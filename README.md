# velxio_blog

Multilingual technical blog for [velxio.dev](https://velxio.dev), built on [Astro 5](https://astro.build/) with [Tailwind CSS v4](https://tailwindcss.com/) and [Pagefind](https://pagefind.app/) for static search.

Default locale is English (served at `/`); 8 other locales live under `/<locale>/`: Spanish, Brazilian Portuguese, Italian, French, Simplified Chinese, German, Japanese, Russian.

## Quick start

```bash
npm install
npm run dev          # http://localhost:4321
npm run build        # static output in dist/ + Pagefind index
npm run preview      # serve the build locally
```

## Write for the Velxio blog

Anyone can propose an article by pull request. Read
[CONTRIBUTING.md](./CONTRIBUTING.md) first: what we publish, the front
matter, images, live simulation embeds, translations and rights. The same
invitation is published at [velxio.dev/blog/contribute/](https://velxio.dev/blog/contribute/).

## Writing posts

Posts are Markdown files at `src/data/blog/<locale>/<slug>.md`. Each one needs a stable `translationKey` linking it to its translations across locales.

Scaffold a fresh post in all 9 locales:

```bash
npm run new -- "my-slug" --title "My title"
```

Then edit `src/data/blog/en/my-slug.md` (the English source) and the auto-translation pipeline can fill in the rest.

## Auto-translating with DeepSeek + Gemini fallback

The pipeline tries DeepSeek first (cheaper) and falls back to Gemini if
DeepSeek 5xx's, times out, or returns invalid frontmatter. Set at least
ONE of `DEEPSEEK_API_KEY` or `GEMINI_API_KEY` in `.env` (see `.env.example`),
then:

```bash
npm run translate:detect    # queue any missing translations
npm run translate:run       # translate one (post, locale) pair
```

Each `translate:run` call hits exactly one LLM, so you stay well under any
free-tier rate limit. Override the order with `LLM_ORDER=gemini,deepseek`.
The queue lives at `.translations/queue.json`. See [CLAUDE.md](./CLAUDE.md)
for the full pipeline reference.

## Project layout

| Path | What's there |
|---|---|
| `src/data/blog/<locale>/` | Markdown posts, one folder per locale |
| `src/pages/` | Default-locale routes (English, served at `/`) |
| `src/pages/[lang]/` | Mirrored routes for the 8 non-default locales |
| `src/i18n/` | Locale list, UI strings, OG/htmlLang metadata |
| `src/utils/i18n.ts` | Locale detection from URL/file path |
| `scripts/` | Post scaffolding and Gemini auto-translation |

`CLAUDE.md` documents the architecture in more detail (i18n routing, content schema, SEO wiring, translation pipeline).

## Tech stack

- [Astro 5](https://astro.build/) — framework, static output
- [Tailwind CSS v4](https://tailwindcss.com/) — styling
- [Pagefind](https://pagefind.app/) — static, multilingual search
- [`@google/genai`](https://github.com/googleapis/js-genai) — Gemini SDK for translations
- [Satori + resvg](https://github.com/vercel/satori) — dynamic OG image generation

## License

[MIT](./LICENSE)
