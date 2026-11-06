import { LOCALE_NAMES } from "./locales.mjs";

/**
 * Build the prompt sent to Gemini. The rules are deliberately strict and
 * repetitive: empirically, technical-blog translation is the case where
 * LLMs most often "help" by reformatting code or rephrasing brand names.
 */
export function buildPrompt({ sourceLocale, targetLocale, content }) {
  const sourceName = LOCALE_NAMES[sourceLocale] ?? sourceLocale;
  const targetName = LOCALE_NAMES[targetLocale] ?? targetLocale;

  return `You are a professional technical translator working on a software development blog.

Translate the following Markdown blog post from ${sourceName} to ${targetName}.

CRITICAL RULES, follow ALL of them:

0. The YAML frontmatter MUST remain valid YAML. Specifically:
   - In any translated value of "title", "description", or any tag, NEVER introduce a stand-alone colon ":" inside the value. If your natural translation would contain a colon, wrap the entire value in double quotes (e.g. \`title: "Foo: bar"\`). Same rule for "#", "&", "*", "!", "|", ">", "@", "\`" at the start of a value.
   - Do NOT introduce blank lines inside the frontmatter.
   - Do NOT add new frontmatter fields.

1. Preserve the YAML frontmatter (the part between the leading "---" lines). Translate ONLY these fields:
   - "title": translate to natural ${targetName}.
   - "description": translate to natural ${targetName}.
   - "tags": translate each tag value to natural ${targetName}, BUT keep brand-name / proper-noun tags (e.g. "velxio", "astro", "github") UNCHANGED.
2. Leave these frontmatter fields EXACTLY as they are, character-for-character: "author", "pubDatetime", "modDatetime", "translationKey", "featured", "draft", "slug", "canonicalURL", "ogImage", "hideEditPost", "timezone", "language".
3. Preserve all Markdown formatting: headings (#, ##, ...), lists, blockquotes, tables, emphasis, links.
4. NEVER translate or modify content inside fenced code blocks (\`\`\`...\`\`\`) or inline code spans (\`code\`). Code stays in the original language. Comments inside code may stay untranslated.
5. URLs in links must remain identical. You may translate the link text, but never the URL.
6. Image alt text may be translated, but image URLs/paths must stay identical.
7. Keep proper nouns and brand names in their original form: Velxio, Astro, Tailwind, TailwindCSS, Pagefind, GitHub, Markdown, JavaScript, TypeScript, Cloudflare, Vercel, Node.js, npm, etc.
8. NEVER use an em dash (\u2014) or an en dash (\u2013) as punctuation, even where the source has one. Choose the punctuation by the role the dash played: a label followed by its explanation takes a colon; an aside or a list takes commas or parentheses; two sentences joined by a dash become two sentences, the second one capitalized. Use the punctuation conventions of ${targetName} (French puts a space before ":"; Japanese and Chinese use the full-width "\uFF1A", "\u3001" and "\u3002"). Hyphens inside words and number ranges stay as they are.
9. Output ONLY the full translated Markdown file (frontmatter first, then body). Do NOT wrap the output in code fences. Do NOT add an introduction, explanation, or trailing notes.

The post to translate is below this line:

----- BEGIN POST -----
${content}
----- END POST -----`;
}
