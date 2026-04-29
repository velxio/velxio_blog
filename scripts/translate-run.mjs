#!/usr/bin/env node
/**
 * Process ONE translation job from the queue. Run manually from the
 * command line. Each call makes exactly one Gemini request, which keeps
 * us well under the free-tier rate limit.
 *
 * Behaviour:
 *   - Picks the oldest pending or failed job whose `nextAttemptAt` is in
 *     the past.
 *   - Calls Gemini to translate the full markdown.
 *   - Validates the output (frontmatter intact, translationKey unchanged).
 *   - On success: writes the target file, marks the job done.
 *   - On failure: bumps `attempts`, sets `nextAttemptAt = now + 1h`,
 *     leaves the job for the next run, exits non-zero so the shell
 *     surfaces it.
 *
 * Required env:
 *   GEMINI_API_KEY     — your Google AI Studio key.
 * Optional env:
 *   GEMINI_MODEL       — defaults to "gemini-3-flash-preview".
 *   RETRY_BACKOFF_MS   — override the 1-hour retry window (for tests).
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
  strictParseFrontmatter,
} from "./translate/parse.mjs";
import { buildPrompt } from "./translate/prompt.mjs";

const DEFAULT_MODEL = "gemini-3-flash-preview";

function isoIn(ms) {
  return new Date(Date.now() + ms).toISOString();
}

/** Strip code fences if the model wrapped its output, normalise trailing newline. */
function cleanGeminiOutput(text) {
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
  console.error(`✗ ${job.translationKey} → ${job.targetLocale}: ${message}`);
  console.error(`  retry at ${job.nextAttemptAt} (attempt #${job.attempts})`);
}

async function main() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error(
      "GEMINI_API_KEY is not set. Put it in .env or pass it as an env var."
    );
    process.exit(1);
  }
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const queue = await loadQueue();
  const job = pickNextJob(queue);
  if (!job) {
    console.log("No translation jobs ready to run.");
    return;
  }

  console.log(
    `→ ${job.translationKey} → ${job.targetLocale} (model: ${model})`
  );

  // ----- 1. Read source file ------------------------------------------------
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

  // ----- 2. Call Gemini -----------------------------------------------------
  const prompt = buildPrompt({
    sourceLocale: job.sourceLocale,
    targetLocale: job.targetLocale,
    content: sourceContent,
  });

  const ai = new GoogleGenAI({ apiKey });
  let response;
  try {
    response = await ai.models.generateContent({ model, contents: prompt });
  } catch (err) {
    await failJob(queue, job, `Gemini API: ${err.message}`);
    process.exit(1);
  }

  const translated = cleanGeminiOutput(response?.text ?? "");
  if (!translated) {
    await failJob(queue, job, "Gemini returned empty response");
    process.exit(1);
  }

  // ----- 3. Validate output -------------------------------------------------
  if (!hasValidFrontmatter(translated)) {
    await failJob(queue, job, "output has invalid frontmatter");
    process.exit(1);
  }
  // Strict YAML parse — catches unquoted colons in title/description, the
  // most frequent way the LLM breaks the file.
  let parsedFm;
  try {
    parsedFm = strictParseFrontmatter(translated);
  } catch (err) {
    await failJob(queue, job, `YAML parse error: ${err.message}`);
    process.exit(1);
  }
  if (parsedFm?.translationKey !== sourceKey) {
    await failJob(
      queue,
      job,
      `translationKey changed: ${sourceKey} → ${parsedFm?.translationKey}`
    );
    process.exit(1);
  }

  // ----- 4. Write target file ----------------------------------------------
  await mkdir(dirname(job.targetFile), { recursive: true });
  await writeFile(job.targetFile, translated, "utf8");

  job.status = "done";
  job.attempts = (job.attempts ?? 0) + 1;
  job.lastError = null;
  job.completedAt = new Date().toISOString();
  await saveQueue(queue);

  console.log(`✓ ${job.targetFile}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
