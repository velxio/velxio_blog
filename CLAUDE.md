# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

A multilingual blog built on **Astro 5** for `velxio.dev`. Posts are Markdown files. Default locale is English; 8 other locales (`es`, `pt-br`, `it`, `fr`, `zh-cn`, `de`, `ja`, `ru`) are mounted under `/<locale>/`. The project ships static HTML with near-zero client-side JS — keep it that way.

## Commands

```bash
npm run dev                      # http://localhost:4321
npm run build                    # astro build → pagefind → copy index to public/ (NO type-check)
npm run build:full               # astro check → astro build → pagefind → copy (type-check first)
npm run preview                  # serve the dist/ build
npm run new -- "<slug>" --title "Post title"
                                 # scaffolds 9 .md files (one per locale) with shared translationKey
npm run translate:detect         # scan for missing translations, append jobs to queue
npm run translate:run            # process ONE queue job (one Gemini call) — meant for cron
npm run translate                # detect + run, in one go
npm run lint                     # eslint
npm run format                   # prettier --write .
npm run format:check             # prettier --check .
npm run sync                     # regenerate astro:content types after schema changes
```

`npm run build` does **not** type-check — it runs `astro build`, then Pagefind, then copies the search index into `public/`. Run `npm run build:full` (or `npm run check`) to type-check with `astro check` first. The Docker `blog-builder` stage runs `npm run build`, so `astro check` errors do **not** block a deploy — catch them yourself before pushing. Target environment is Linux; the build copy step uses `cp -r` so a POSIX shell is assumed.

Pagefind (search) requires a build to run — `npm run dev` shows a placeholder, real results only appear after `npm run build`.

## Architecture: the i18n routing model

This is the only non-obvious thing in the codebase. **Every data-driven page exists twice**:

| Default locale (English) | Other locales (8) |
|---|---|
| `src/pages/index.astro` | `src/pages/[lang]/index.astro` |
| `src/pages/posts/[...page].astro` | `src/pages/[lang]/posts/[...page].astro` |
| `src/pages/posts/[...slug]/index.astro` | `src/pages/[lang]/posts/[...slug]/index.astro` |
| `src/pages/posts/[...slug]/index.png.ts` | `src/pages/[lang]/posts/[...slug]/index.png.ts` |
| `src/pages/tags/...` | `src/pages/[lang]/tags/...` |
| `src/pages/archives/index.astro` | `src/pages/[lang]/archives/index.astro` |
| `src/pages/search.astro` | `src/pages/[lang]/search.astro` |
| `src/pages/rss.xml.ts` | `src/pages/[lang]/rss.xml.ts` |

**Why the duplication:** `prefixDefaultLocale: false` in `astro.config.ts` means the default locale serves at root with no `/en/` prefix. Astro requires separate page files for prefixed and unprefixed routes. The `[lang]` versions return `getStaticPaths` over `NON_DEFAULT_LOCALES` (from `src/i18n/config.ts`) — they never include `en`.

**About pages are different**: they live in `src/pages/<locale>/about.md` (literal folders, not `[lang]`) because their content is unique per language. Static folder routes win over dynamic `[lang]` routes in Astro, so this works alongside the dynamic mirrors.

When adding a new page type:
1. Create the default-locale version at `src/pages/foo.astro`.
2. Create `src/pages/[lang]/foo.astro` with `getStaticPaths` returning `NON_DEFAULT_LOCALES.map(lang => ({ params: { lang } }))`.
3. Both files read locale via `getLocaleFromPath(Astro.url.pathname)` (default-locale page) or `Astro.params.lang` (`[lang]` page).
4. Use `t(locale)` from `src/i18n/ui.ts` for UI strings, never hardcode.
5. Use `localizedPath("/foo", locale)` from `src/utils/i18n.ts` for internal links.

## Content collection

`src/content.config.ts` defines a single `blog` collection. Posts live at `src/data/blog/<locale>/<slug>.md`. The locale is **inferred from the folder name**, not the frontmatter — `getLocaleFromFilePath()` reads it from `post.filePath`.

Required frontmatter on every post:
- `translationKey: <stable-id>` — links the same article across all 9 locales. Used by `PostDetails.astro` to build hreflang alternates and the language switcher's per-translation URLs.

Filtering by locale flows through three helpers, all of which take an optional `locale` parameter:
- `getSortedPosts(posts, locale)` — listings, RSS, prev/next
- `getUniqueTags(posts, locale)` — tag indexes
- `getPostsByTag(posts, tag, locale)` — tag pages

Pass the locale wherever you query; otherwise you'll mix all 9 languages into one feed.

## i18n internals

- `src/i18n/config.ts` — `LOCALES`, `DEFAULT_LOCALE` (`en`), `NON_DEFAULT_LOCALES`, `LOCALE_META` (htmlLang, native name, og locale, dir).
- `src/i18n/ui.ts` — typed `UIStrings` interface and the `UI` record with all 9 translations. `t(locale)` returns the strings for a locale (falls back to English).
- `src/utils/i18n.ts` — `getLocaleFromPath`, `getLocaleFromFilePath`, `getLocaleFromId`, `localizedPath`, `stripLocaleFromPath`. The defaults match the `prefixDefaultLocale: false` convention: default locale → no prefix.
- `src/utils/getPath.ts` — turns a content collection entry's `id`/`filePath` into a public URL path with the correct locale prefix. The first folder segment after `src/data/blog/` is treated as the locale and stripped from the URL slug.

When adding a UI string, add the field to the `UIStrings` type AND to all 9 entries in `UI`. TypeScript will fail the build if any locale is missing it.

When adding a new locale:
1. Add it to `LOCALES` and `LOCALE_META` in `src/i18n/config.ts`.
2. Add a full UI translation entry in `src/i18n/ui.ts`.
3. Create `src/data/blog/<locale>/` and translate existing posts (or use `npm run new`).
4. Create `src/pages/<locale>/about.md`.
5. Update `astro.config.ts` `i18n.locales` AND the sitemap's `i18n.locales` mapping (the second one needs the BCP-47 form, e.g. `"zh-cn": "zh-CN"`).

## SEO

The `Layout.astro` automatically emits, on every page:
- `<html lang>` and `dir` from `LOCALE_META`
- `<link rel="alternate" hreflang="...">` for all 9 locales + `x-default`
- `og:locale` + `og:locale:alternate`
- BlogPosting JSON-LD with `inLanguage`
- Per-locale RSS auto-discovery link

Listing pages compute alternates by stripping the current locale prefix and re-localizing for each language. Post detail pages override this by passing an `alternates` prop computed from `translationKey` matches — slugs differ per language (e.g. `/posts/welcome` ↔ `/es/posts/bienvenida`), so the simple URL-rewrite logic isn't enough there. `PostDetails.astro` is where this is wired up.

## Region detection (no redirect)

`src/components/LanguageSuggestionBanner.astro` injects an inline script (~1.5 KB, no external deps) that reads `navigator.language[s]`, compares with the current URL's locale, and shows a dismissible banner if they differ. **Never auto-redirect based on Accept-Language** — Google indexes what it crawls, and forced redirects break SEO and confuse traveling users. The banner is the agreed pattern (see Wikipedia/MDN/GitHub).

## Search (Pagefind)

Pagefind runs in the build step and auto-detects locales from `<html lang>`. The `data-pagefind-body`, `data-pagefind-filter="language:<htmlLang>"`, and `data-pagefind-meta="language:<htmlLang>"` attributes on `<main>` in `PostDetails.astro` and `AboutLayout.astro` constrain results to the current locale. Each `/search` page passes `filters: { language: [<htmlLang>] }` to PagefindUI so users only see results in their current language. If you add a new content type, give its `<main>` the same three attributes or it won't be searchable.

Pagefind warns about no stemming for `ja` and `zh-cn` — informational, not an error.

## Theme/styling

Tailwind v4 via `@tailwindcss/vite`. CSS lives in `src/styles/`. The light/dark toggle and FOUC-prevention bootstrap script are inline in `Layout.astro` — don't move them into an external file or you'll reintroduce flash-of-wrong-theme.

## Auto-translation pipeline (manual)

Posts written in English (`src/data/blog/en/*.md`) are translated to the other 8 locales via Gemini. Each invocation makes **one** Gemini call (one post → one target locale), so we never trip the free-tier rate limit. Run the commands manually whenever you want progress.

### Setup

1. Get a key at https://aistudio.google.com/app/apikey.
2. Copy `.env.example` to `.env` and fill in `GEMINI_API_KEY`. `.env` is gitignored.
3. Optional: override `GEMINI_MODEL` (default `gemini-3-flash-preview`) or `RETRY_BACKOFF_MS` (default 1h, used to gate retries of failed jobs).

### Day-to-day usage

```bash
# 1. Write the English source. Either scaffold all 9 locales:
npm run new -- mi-post --title "My post"
#    …or just create src/data/blog/en/mi-post.md by hand.
#    Other locales DON'T need to exist yet.

# 2. Set draft: false on the English file once it's ready.

# 3. Queue the 8 missing translations:
npm run translate:detect

# 4. Translate one locale at a time. Each call hits Gemini once:
npm run translate:run    # → es
npm run translate:run    # → pt-br
# …repeat 6 more times for the rest. Run them whenever you want.

# Or chain detect + one run:
npm run translate
```

### How the pipeline works

**State**: `.translations/queue.json` (committed). Each job has `status` (`pending` / `failed` / `done` / `skipped`), `attempts`, `lastError`, `nextAttemptAt`. Failures back off by 1h — running `translate:run` before that backoff expires picks a different job (or no-op if none ready).

**Flow**:
1. `scripts/translate-detect.mjs` walks `src/data/blog/<locale>/*.md`, indexes posts by `translationKey`, queues a job for every (English-source, missing-target-locale) pair. Drafts (`draft: true`) are skipped. Idempotent — re-runs never duplicate jobs, never overwrite existing translations.
2. `scripts/translate-run.mjs` picks the oldest eligible job (`pickNextJob()` in `scripts/translate/queue.mjs`), reads the source, sends it to Gemini with the prompt in `scripts/translate/prompt.mjs`, validates the output (frontmatter intact, `translationKey` unchanged), writes the target file, marks the job `done`. On any failure, marks `failed` with `nextAttemptAt = now + 1h` and exits non-zero.

**Prompt invariants** (enforced in `scripts/translate/prompt.mjs`): preserve frontmatter except `title`/`description`/`tags`, keep code fences and inline code untouched, keep URLs identical, keep brand-name tags (velxio, astro, github…) untranslated.

### Edge cases

- **Updating an English post after translations exist**: `translate:detect` won't re-queue a locale whose target file already exists. To force a retranslation, delete the target file (or all 8) and run `translate:detect` again.
- **Manually written translation**: just create the file in the target locale; detect will skip it. If a job already exists in the queue, set its `status` to `"skipped"` in `queue.json`.
- **Persistent failure**: open `queue.json`, read `lastError`, fix the underlying issue (often: model name, quota, source frontmatter). To retry immediately, set `nextAttemptAt` to a past timestamp.

### Locale list duplication

`scripts/translate/locales.mjs` (used by Node scripts) mirrors `src/i18n/config.ts` (used by Astro). Keep them in sync — both must list the same 9 codes. Reason: importing `.ts` from plain Node scripts requires extra tooling, not worth it for a 9-item list.

## Embedding a live simulation

Any post can embed a runnable Velxio gallery example (raw HTML is allowed
in Markdown; styles live in `src/styles/global.css`):

```html
<div class="velxio-embed">
  <iframe src="https://velxio.dev/embed/example/<example-id>"
          title="Live simulation" loading="lazy" allowfullscreen></iframe>
</div>
```

`<example-id>` is the gallery example's id (the last URL segment on
`velxio.dev/examples/<id>`). The iframe shows a poster and does nothing
until the reader clicks Run — cheap to include several per post. Only
embed Arduino examples on an AVR, RP2040/Pico or ESP32 board; STM32 (a paid
board), Raspberry Pi 3/4/5, ESP32-CAM and MicroPython/ESP-IDF examples render
an "Open in Velxio" card instead of running inline, which reads poorly in a
tutorial. URLs are locale-independent — the same snippet survives
translation untouched (the pipeline keeps URLs identical by contract).

## Authors

Posts sign with the `author` frontmatter value (default: "Velxio"): one
key, or a list (`author: [key-one, key-two]`) for a post by several
people. Each key resolves against `src/data/authors.ts` into a byline
card at the foot of the post (name, bio, GitHub / LinkedIn / website
links, initials badge or optional avatar in `public/authors/`), and into
the BlogPosting JSON-LD (the default "Velxio" key keeps its historical
name and profile URL there). To add an author: add a registry entry,
then set `author: "<key>"` in the post. Unknown keys degrade to a bare
name.

## Community posts

The repo is public and takes articles by pull request. The guide for
contributors is a page of the blog itself, `src/pages/contribute.md`
(`velxio.dev/blog/contribute/`: what we publish, front matter,
`public/blog-shots/community/<slug>/` for pictures, translations, rights).
It is English only: `locales: [en]` in its frontmatter tells
`AboutLayout` to offer no other language. `CONTRIBUTING.md` is a short
summary that points to it, so change the rules in the page, not there.
The PR checklist is `.github/PULL_REQUEST_TEMPLATE.md`. Contributors
must NOT run `npm run new`: a placeholder file counts as an existing
translation for `translate:detect`, so that locale is never translated.

## Conventions

- Code style: Prettier + `prettier-plugin-astro` + `prettier-plugin-tailwindcss`. ESLint config at `eslint.config.js`.
- Commits follow Conventional Commits where reasonable; not strictly enforced.
- TypeScript path alias: `@/*` → `src/*` (see `tsconfig.json`).
