#!/usr/bin/env node
/**
 * Process ONE translation job from the queue. Run manually from the
 * command line, or wire it into a daily cron — each call hits exactly
 * one LLM, which keeps us well under any free-tier rate limit.
 *
 * Provider order (controlled by `LLM_ORDER`, default `deepseek,gemini`):
 *   1. DeepSeek — primary; cheaper for the bulk of traffic.
 *   2. Gemini   — fallback when DeepSeek 5xx's, times out, or returns
 *                 invalid frontmatter.
 *
 * If a provider has no API key set, it is silently skipped. If every
 * configured provider fails, the job is marked `failed` with a 1h
 * backoff and the script exits non-zero.
 *
 * Required env (at least ONE):
 *   DEEPSEEK_API_KEY    — https://platform.deepseek.com/api_keys
 *   GEMINI_API_KEY      — https://aistudio.google.com/app/apikey
 *
 * Optional env:
 *   LLM_ORDER           — comma list, e.g. `gemini,deepseek` to flip the order.
 *   DEEPSEEK_MODEL      — default `deepseek-chat`.
 *   GEMINI_MODEL        — default `gemini-3-flash-preview`.
 *   DEEPSEEK_BASE_URL   — default `https://api.deepseek.com`.
 *   RETRY_BACKOFF_MS    — default 1h.
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";
import { GoogleGenAI } from "@google/genai";

import {
  HOUR_MS,
  loadQueue,
  saveQueue,
  pickNextJob,
} from "./translate/queue.mjs";
import {
  extractField,
  hasValidFrontmatter,
  splitFrontmatter,
  strictParseFrontmatter,
} from "./translate/parse.mjs";
import { buildPrompt } from "./translate/prompt.mjs";
import { callDeepSeek, DeepSeekError } from "./translate/deepseek.mjs";

const DEFAULT_GEMINI_MODEL = "gemini-3-flash-preview";

function isoIn(ms) {
  return new Date(Date.now() + ms).toISOString();
}

/** Strip code fences if the model wrapped its output, normalise trailing newline. */
function cleanModelOutput(text) {
  if (!text) return "";
  let t = text.trim();
  const fenced = /^```(?:markdown|md)?\r?\n([\s\S]*?)\r?\n```$/;
  const m = fenced.exec(t);
  if (m) t = m[1].trim();
  return t.endsWith("\n") ? t : t + "\n";
}

async function failJob(queue, job, message) {
  job.status = "failed";
  job.attempts = (job.attempts ?? 0) + 1;
  job.lastError = message;
  job.nextAttemptAt = isoIn(
    Number(process.env.RETRY_BACKOFF_MS) || HOUR_MS
  );
  await saveQueue(queue);
  console.error(`x ${job.translationKey} -> ${job.targetLocale}: ${message}`);
  console.error(`  retry at ${job.nextAttemptAt} (attempt #${job.attempts})`);
}

/**
 * Run the user prompt through one provider and validate the output.
 * Returns the cleaned, validated translation on success. Throws an
 * error message string on any failure so the caller can fall through
 * to the next provider.
 */
async function tryProvider(name, prompt, sourceKey) {
  let raw;
  if (name === "deepseek") {
    const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) throw new Error("DEEPSEEK_API_KEY not set");
    raw = await callDeepSeek({ apiKey, prompt });
  } else if (name === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) throw new Error("GEMINI_API_KEY not set");
    const model = process.env.GEMINI_MODEL || DEFAULT_GEMINI_MODEL;
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
    });
    raw = response?.text ?? "";
  } else {
    throw new Error(`unknown provider "${name}"`);
  }

  const cleaned = cleanModelOutput(raw);
  if (!cleaned) throw new Error(`${name} returned empty response`);

  if (!hasValidFrontmatter(cleaned)) {
    throw new Error(`${name} output has invalid frontmatter`);
  }
  let parsed;
  try {
    parsed = strictParseFrontmatter(cleaned);
  } catch (err) {
    throw new Error(`${name} YAML parse error: ${err.message}`);
  }
  if (parsed?.translationKey !== sourceKey) {
    throw new Error(
      `${name} changed translationKey: ${sourceKey} -> ${parsed?.translationKey}`
    );
  }
  return cleaned;
}

/**
 * A long post in a token-heavy locale (Russian, Japanese) overflows the
 * provider's output ceiling and the tail of the translation is lost. Above
 * CHUNK_CHARS characters the body is split at second-level headings into
 * pieces that each fit comfortably, every piece is sent with the real
 * frontmatter in front (so the prompt and the validation stay the same),
 * and the pieces are joined back with the frontmatter of the first one.
 */
const CHUNK_CHARS = Number(process.env.TRANSLATE_CHUNK_CHARS) || 9000;

function chunkSource(content) {
  if (content.length <= CHUNK_CHARS) return [content];
  const { frontmatter, body } = splitFrontmatter(content);
  if (frontmatter === null) return [content];
  const fm = `---\n${frontmatter}\n---\n`;
  const sections = body.split(/^(?=## )/m);
  const chunks = [];
  let current = "";
  for (const section of sections) {
    if (current && current.length + section.length > CHUNK_CHARS) {
      chunks.push(current);
      current = "";
    }
    current += section;
  }
  if (current) chunks.push(current);
  return chunks.map(c => fm + c);
}

function joinChunks(translatedChunks) {
  const [first, ...rest] = translatedChunks;
  const tail = rest.map(c => splitFrontmatter(c).body.replace(/^\n+/, ""));
  return [first.replace(/\n+$/, "\n"), ...tail]
    .map(t => (t.endsWith("\n") ? t : t + "\n"))
    .join("\n");
}

async function main() {
  const order = (process.env.LLM_ORDER || "deepseek,gemini")
    .split(",")
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);

  const configured = order.filter(name => {
    if (name === "deepseek") return !!process.env.DEEPSEEK_API_KEY;
    if (name === "gemini") return !!process.env.GEMINI_API_KEY;
    return false;
  });

  if (configured.length === 0) {
    console.error(
      "No LLM provider configured. Set DEEPSEEK_API_KEY or GEMINI_API_KEY in the environment."
    );
    process.exit(1);
  }

  const queue = await loadQueue();
  const job = pickNextJob(queue);
  if (!job) {
    console.log("No translation jobs ready to run.");
    return;
  }

  console.log(
    `-> ${job.translationKey} -> ${job.targetLocale} (providers: ${configured.join(", ")})`
  );

  let sourceContent;
  try {
    sourceContent = await readFile(job.sourceFile, "utf8");
  } catch (err) {
    await failJob(queue, job, `source file unreadable: ${err.message}`);
    process.exit(1);
  }
  if (!hasValidFrontmatter(sourceContent)) {
    await failJob(queue, job, "source file has invalid frontmatter");
    process.exit(1);
  }
  const sourceKey = extractField(sourceContent, "translationKey");
  if (!sourceKey) {
    await failJob(queue, job, "source file is missing translationKey");
    process.exit(1);
  }

  const chunks = chunkSource(sourceContent);
  if (chunks.length > 1) {
    console.log(`  source is ${sourceContent.length} chars, translating in ${chunks.length} chunks`);
  }

  let providerUsed = null;
  const errors = [];
  const translatedChunks = [];
  for (const [index, chunk] of chunks.entries()) {
    const prompt = buildPrompt({
      sourceLocale: job.sourceLocale,
      targetLocale: job.targetLocale,
      content: chunk,
    });
    let translatedChunk = null;
    for (const name of configured) {
      try {
        translatedChunk = await tryProvider(name, prompt, sourceKey);
        providerUsed = name;
        break;
      } catch (err) {
        const detail =
          err instanceof DeepSeekError && err.status
            ? `HTTP ${err.status}`
            : err.message;
        errors.push(`${name} (chunk ${index + 1}/${chunks.length}): ${detail}`);
        console.warn(`  ! ${name} failed on chunk ${index + 1} (${detail}), falling through`);
      }
    }
    if (!translatedChunk) break;
    translatedChunks.push(translatedChunk);
  }

  if (translatedChunks.length !== chunks.length) {
    await failJob(queue, job, `all providers failed [${errors.join(" | ")}]`);
    process.exit(1);
  }
  const translated = joinChunks(translatedChunks);

  await mkdir(dirname(job.targetFile), { recursive: true });
  await writeFile(job.targetFile, translated, "utf8");

  job.status = "done";
  job.attempts = (job.attempts ?? 0) + 1;
  job.lastError = null;
  job.completedAt = new Date().toISOString();
  job.providerUsed = providerUsed;
  await saveQueue(queue);

  console.log(`v ${job.targetFile} (via ${providerUsed})`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
