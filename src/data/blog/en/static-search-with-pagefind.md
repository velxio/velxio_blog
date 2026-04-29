---
author: Velxio
pubDatetime: 2026-04-15T11:00:00Z
title: Static-site search with Pagefind
translationKey: static-search-with-pagefind
featured: false
draft: false
tags:
  - pagefind
  - search
  - performance
description: How Pagefind delivers full-text search on a static site without a server, and why it scales further than you'd expect.
---

Most static sites bolt on search by either shipping the entire content as JSON (fine until you have 50 posts) or by punting to a hosted service (Algolia, Elastic, Meilisearch). [Pagefind](https://pagefind.app/) takes a third path: it compiles a sharded, on-demand index after the build and serves it as static files.

## How it works

After `astro build`, you point Pagefind at the output directory:

```bash
pagefind --site dist
```

It crawls the HTML, extracts text from elements you've marked, and writes a binary index to `dist/pagefind/`. The browser fetches only the shards relevant to the current query — typically 50–200 KB per search, regardless of corpus size.

Three things make this work:

1. **Sharded index**. Each shard contains a slice of the vocabulary. The runtime fetches only the shards that match your query letters.
2. **Wasm-powered**. The matching engine is a tiny WebAssembly module — no JS-side text processing.
3. **Per-language stemming**. Pagefind detects `<html lang>` and applies the right stemmer (English, German, Spanish, French, etc.).

## Marking content

By default Pagefind indexes the whole `<body>`. That's almost never what you want — header, footer, and nav pollute results. Tag the actual article body explicitly:

```astro
<main data-pagefind-body>
  <h1>{title}</h1>
  <article>
    <Content />
  </article>
</main>
```

To exclude something inside the article (e.g., a "Related posts" sidebar), use `data-pagefind-ignore`:

```astro
<aside data-pagefind-ignore>…</aside>
```

## Filters and metadata

You can attach faceted filters to pages, then expose them as checkboxes in the UI:

```astro
<main
  data-pagefind-body
  data-pagefind-filter={`language:${htmlLang}`}
  data-pagefind-meta={`language:${htmlLang}`}
>
```

Then in the search UI:

```js
const search = new PagefindUI({
  element: "#search",
  filters: { language: ["en"] },
});
```

This is how the Velxio blog scopes search to the user's current locale.

## When NOT to use Pagefind

- **Server-rendered content**: Pagefind only indexes what's in the static HTML output.
- **Real-time freshness**: indexes are rebuilt on each `pagefind` run. If your "search" needs to reflect database state seconds after writes, you want a hosted service.
- **Massive corpora**: works well up to ~10k pages on a typical static blog. Past that, sharded fetches still happen but UI latency grows; consider [Meilisearch](https://www.meilisearch.com/) self-hosted instead.

## The sweet spot

Pagefind shines for content sites in the 50–5000 page range — blogs, docs, knowledge bases — where you want sub-100ms search, multi-language support, zero infrastructure, and a tiny client-side payload. That's most of the static web.
