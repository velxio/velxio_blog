/**
 * Persistent job queue for the Gemini auto-translate pipeline.
 *
 * State lives in `.translations/queue.json` and is committed to the repo,
 * so anyone running the scripts sees the same state. Each job represents
 * "translate one post into one target locale".
 */
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname } from "node:path";

export const QUEUE_PATH = ".translations/queue.json";

/** Hour in milliseconds — used for retry backoff. */
export const HOUR_MS = 60 * 60 * 1000;

/**
 * @typedef {Object} TranslationJob
 * @property {string} translationKey      Stable id shared across all locale variants.
 * @property {string} sourceLocale        Locale of the source file (usually "en").
 * @property {string} targetLocale        Locale to translate INTO.
 * @property {string} sourceFile          Path to source markdown (POSIX).
 * @property {string} targetFile          Path to target markdown (POSIX).
 * @property {"pending"|"failed"|"done"|"skipped"} status
 * @property {number} attempts            How many times we've tried.
 * @property {string|null} lastError      Last error message, if any.
 * @property {string} createdAt           ISO timestamp when queued.
 * @property {string} nextAttemptAt       ISO timestamp of next eligible run.
 * @property {string|null} completedAt    ISO timestamp when status went to "done".
 */

/**
 * @returns {Promise<{jobs: TranslationJob[]}>}
 */
export async function loadQueue() {
  try {
    const raw = await readFile(QUEUE_PATH, "utf8");
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.jobs)) return { jobs: [] };
    return parsed;
  } catch (err) {
    if (err.code === "ENOENT") return { jobs: [] };
    throw err;
  }
}

export async function saveQueue(queue) {
  await mkdir(dirname(QUEUE_PATH), { recursive: true });
  await writeFile(QUEUE_PATH, JSON.stringify(queue, null, 2) + "\n", "utf8");
}

export function jobKey(translationKey, targetLocale) {
  return `${translationKey}::${targetLocale}`;
}

/** Find the oldest job that's eligible to run right now. */
export function pickNextJob(queue) {
  const now = Date.now();
  return (
    queue.jobs
      .filter(
        j =>
          (j.status === "pending" || j.status === "failed") &&
          new Date(j.nextAttemptAt).getTime() <= now
      )
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      )[0] ?? null
  );
}

export function summarizeQueue(queue) {
  const counts = { pending: 0, failed: 0, done: 0, skipped: 0 };
  for (const j of queue.jobs) {
    counts[j.status] = (counts[j.status] ?? 0) + 1;
  }
  return counts;
}
