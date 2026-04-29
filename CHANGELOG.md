# Changelog

All notable changes to **velxio_blog** are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] – 2026-04-29

Initial version of the Velxio blog. Multilingual Astro 5 site with a
Gemini-based auto-translation pipeline.

### Added

- **Multilingual blog** with 9 locales: English (default), Spanish,
  Brazilian Portuguese, Italian, French, Simplified Chinese, German,
  Japanese, Russian.
  - Default locale at `/`, others under `/<locale>/`.
  - Per-locale RSS feeds, sitemaps with `hreflang`, OG locale meta,
    BlogPosting JSON-LD `inLanguage`.
  - Language switcher in the header and a non-redirecting region
    suggestion banner driven by `navigator.language`.
- **Cards with images** on every listing page (home, posts, tags,
  archives) — falls back to the dynamic OG image when no `ogImage`
  is set in frontmatter.
- **Related posts** section on every post detail page, ranked by tag
  overlap and recency, scoped to the current locale.
- **Auto-translation pipeline** using `@google/genai`:
  - `npm run translate:detect` queues missing translations.
  - `npm run translate:run` translates one (post, locale) pair via
    Gemini and writes the validated markdown.
  - Persistent queue at `.translations/queue.json` with retry/backoff
    and strict YAML validation of LLM output.
- **`npm run new` script** that scaffolds an empty post in all 9
  locales with a shared `translationKey`.
- **Pagefind static search** scoped per-locale (filters indexed
  results to the user's current language).

### Changed

- Image cards on listing pages with two layouts (`row` for full-width
  listings, `stack` for the related-posts grid).
- `src/content.config.ts` requires a `translationKey` field on every post.
