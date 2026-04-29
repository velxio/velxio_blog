/**
 * Frontmatter helpers used by the translation pipeline. We need to:
 *   1. detect that a markdown file *has* valid frontmatter,
 *   2. read a single top-level scalar field (e.g. translationKey, draft),
 *   3. validate that the YAML actually parses (catches the most common
 *      LLM failure mode — unquoted colons in translated titles).
 */
import yaml from "js-yaml";

/** Matches everything between the first two `---` markers (with optional CR). */
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;

export function hasValidFrontmatter(content) {
  return FRONTMATTER_RE.test(content);
}

export function splitFrontmatter(content) {
  const m = FRONTMATTER_RE.exec(content);
  if (!m) return { frontmatter: null, body: content };
  return { frontmatter: m[1], body: m[2] };
}

/** Extract a top-level scalar field from frontmatter (string, boolean, number). */
export function extractField(content, key) {
  const { frontmatter } = splitFrontmatter(content);
  if (!frontmatter) return null;
  const re = new RegExp(`^${escapeRegex(key)}:\\s*(.+)$`, "m");
  const m = re.exec(frontmatter);
  if (!m) return null;
  return stripQuotes(m[1].trim());
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripQuotes(s) {
  if (
    (s.startsWith('"') && s.endsWith('"')) ||
    (s.startsWith("'") && s.endsWith("'"))
  ) {
    return s.slice(1, -1);
  }
  return s;
}

/**
 * Parse the frontmatter strictly. Returns the parsed object on success,
 * throws an Error with a helpful message if YAML is invalid. Used to
 * validate translator output before writing it to disk.
 */
export function strictParseFrontmatter(content) {
  const { frontmatter } = splitFrontmatter(content);
  if (frontmatter === null) {
    throw new Error("no frontmatter found");
  }
  return yaml.load(frontmatter, { schema: yaml.JSON_SCHEMA });
}
