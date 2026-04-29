#!/usr/bin/env node
/**
 * Scans the blog content tree, finds posts in the source locale that are
 * missing one or more target-locale translations, and adds those gaps to
 * the persistent job queue at `.translations/queue.json`.
 *
 * Idempotent: running it repeatedly never duplicates jobs (existing jobs
 * are matched by translationKey + targetLocale, regardless of their status).
 */
import { readdir, readFile } from "node:fs/promises";
import { extname, join, basename } from "node:path";
import { LOCALES, SOURCE_LOCALE, TARGET_LOCALES } from "./translate/locales.mjs";
import { extractField, hasValidFrontmatter } from "./translate/parse.mjs";
import {
  loadQueue,
  saveQueue,
  jobKey,
  summarizeQueue,
} from "./translate/queue.mjs";

const BLOG_DIR = "src/data/blog";

async function listMdFiles(dir) {
  try {
    const entries = await readdir(dir, { withFileTypes: true });
    return entries
      .filter(e => e.isFile() && extname(e.name) === ".md")
      .map(e => e.name);
  } catch (err) {
    if (err.code === "ENOENT") return [];
    throw err;
  }
}

async function readPostMeta(file) {
  const content = await readFile(file, "utf8");
  if (!hasValidFrontmatter(content)) return null;
  return {
    translationKey: extractField(content, "translationKey"),
    draft: extractField(content, "draft") === "true",
    file,
  };
}

async function indexAllPosts() {
  /** translationKey → Set<locale> */
  const have = new Map();
  for (const locale of LOCALES) {
    const files = await listMdFiles(join(BLOG_DIR, locale));
    for (const name of files) {
      const meta = await readPostMeta(join(BLOG_DIR, locale, name));
      if (!meta?.translationKey) continue;
      const set = have.get(meta.translationKey) ?? new Set();
      set.add(locale);
      have.set(meta.translationKey, set);
    }
  }
  return have;
}

async function main() {
  const queue = await loadQueue();
  const existingJobs = new Set(
    queue.jobs.map(j => jobKey(j.translationKey, j.targetLocale))
  );

  const haveByKey = await indexAllPosts();

  const sourceFiles = await listMdFiles(join(BLOG_DIR, SOURCE_LOCALE));
  let added = 0;
  let skippedDraft = 0;

  for (const name of sourceFiles) {
    const sourcePath = join(BLOG_DIR, SOURCE_LOCALE, name);
    const meta = await readPostMeta(sourcePath);
    if (!meta?.translationKey) continue;
    if (meta.draft) {
      skippedDraft++;
      continue;
    }

    const slug = basename(name, ".md");
    const have = haveByKey.get(meta.translationKey) ?? new Set();

    for (const target of TARGET_LOCALES) {
      if (have.has(target)) continue;
      const key = jobKey(meta.translationKey, target);
      if (existingJobs.has(key)) continue;

      const now = new Date().toISOString();
      queue.jobs.push({
        translationKey: meta.translationKey,
        sourceLocale: SOURCE_LOCALE,
        targetLocale: target,
        sourceFile: sourcePath.replace(/\\/g, "/"),
        targetFile: join(BLOG_DIR, target, `${slug}.md`).replace(/\\/g, "/"),
        status: "pending",
        attempts: 0,
        lastError: null,
        createdAt: now,
        nextAttemptAt: now,
        completedAt: null,
      });
      existingJobs.add(key);
      added++;
    }
  }

  await saveQueue(queue);
  const counts = summarizeQueue(queue);
  console.log(
    `Detected ${added} new translation job(s).` +
      (skippedDraft ? ` Skipped ${skippedDraft} draft source post(s).` : "")
  );
  console.log(
    `Queue: ${counts.pending} pending, ${counts.failed} failed, ` +
      `${counts.done} done, ${counts.skipped ?? 0} skipped.`
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
