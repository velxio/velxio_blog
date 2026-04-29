---
author: Velxio
pubDatetime: 2026-04-25T09:30:00Z
title: Getting started with Astro 5
translationKey: getting-started-with-astro-5
featured: true
draft: false
tags:
  - astro
  - tutorial
  - web
description: A practical 10-minute walkthrough of Astro 5 — content collections, server islands and the new image pipeline.
---

Astro 5 ships with a handful of features that change how content-driven sites are built. This post walks you through the most useful ones with code you can copy.

## Table of contents

## Install and bootstrap

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

The CLI will ask a few questions — pick **Empty** for the cleanest start, then add integrations as you go.

## Content collections, the new way

Define a collection in `src/content.config.ts`:

```ts
import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const blog = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/data/blog" }),
  schema: z.object({
    title: z.string(),
    pubDate: z.date(),
    draft: z.boolean().default(false),
    tags: z.array(z.string()).default([]),
  }),
});

export const collections = { blog };
```

Three things to notice:

1. The new `glob` loader replaces the old "files in `src/content/<col>/`" convention. You can put markdown anywhere.
2. Schemas are Zod — typos in frontmatter become build errors.
3. `astro sync` regenerates types whenever you change the schema.

## Server islands

Server islands let you defer slow components until after the static shell is rendered. Mark a component with `server:defer` and provide a fallback:

```astro
---
import LiveMetrics from "@/components/LiveMetrics.astro";
---
<LiveMetrics server:defer>
  <p slot="fallback">Loading metrics…</p>
</LiveMetrics>
```

The static page ships first; the island streams in afterwards. No client-side JS needed for hydration.

## Responsive images

The new image pipeline generates responsive `srcset` automatically:

```astro
---
import { Image } from "astro:assets";
import hero from "@/assets/hero.jpg";
---
<Image src={hero} alt="Hero" widths={[400, 800, 1200]} sizes="100vw" />
```

`@resvg/resvg-js` and `sharp` handle the work at build time. Output sizes are deterministic, so caching is straightforward.

## What to read next

- [Astro docs — Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Astro docs — Server islands](https://docs.astro.build/en/guides/server-islands/)

That's the 10-minute tour. The rest of the framework is mostly the same as Astro 4, so existing knowledge transfers cleanly.
