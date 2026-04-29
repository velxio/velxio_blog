---
author: Velxio
pubDatetime: 2026-04-25T09:30:00Z
title: Iniziare con Astro 5
translationKey: getting-started-with-astro-5
featured: true
draft: false
tags:
  - astro
  - tutorial
  - web
description: Una guida pratica di 10 minuti su Astro 5 — content collections, server islands e la nuova pipeline per le immagini.
---

Astro 5 introduce diverse funzionalità che cambiano il modo in cui vengono realizzati i siti basati sui contenuti. Questo post ti guiderà attraverso le più utili con codice che puoi copiare.

## Indice

## Installazione e bootstrap

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

La CLI ti porrà alcune domande: scegli **Empty** per l'inizio più pulito, poi aggiungi le integrazioni man mano.

## Content collections, il nuovo approccio

Definisci una collezione in `src/content.config.ts`:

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

Tre cose da notare:

1. Il nuovo loader `glob` sostituisce la vecchia convenzione dei "file in `src/content/<col>/`". Puoi inserire il markdown ovunque.
2. Gli schemi sono basati su Zod: gli errori di battitura nel frontmatter diventano errori di build.
3. `astro sync` rigenera i tipi ogni volta che modifichi lo schema.

## Server islands

Le server islands permettono di differire i componenti lenti fino a dopo il rendering della shell statica. Contrassegna un componente con `server:defer` e fornisci un fallback:

```astro
---
import LiveMetrics from "@/components/LiveMetrics.astro";
---
<LiveMetrics server:defer>
  <p slot="fallback">Caricamento metriche…</p>
</LiveMetrics>
```

La pagina statica viene inviata per prima; l'island arriva in streaming successivamente. Non è necessario alcun JS lato client per l'idratazione.

## Immagini responsive

La nuova pipeline per le immagini genera automaticamente `srcset` responsive:

```astro
---
import { Image } from "astro:assets";
import hero from "@/assets/hero.jpg";
---
<Image src={hero} alt="Hero" widths={[400, 800, 1200]} sizes="100vw" />
```

`@resvg/resvg-js` e `sharp` gestiscono il lavoro in fase di build. Le dimensioni dell'output sono deterministiche, quindi il caching è semplice.

## Cosa leggere dopo

- [Documentazione Astro — Content collections](https://docs.astro.build/en/guides/content-collections/)
- [Documentazione Astro — Server islands](https://docs.astro.build/en/guides/server-islands/)

Questo conclude il tour di 10 minuti. Il resto del framework è per lo più identico ad Astro 4, quindi le conoscenze esistenti si applicano senza problemi.
