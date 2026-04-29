---
author: Velxio
pubDatetime: 2026-04-25T09:30:00Z
title: Premiers pas avec Astro 5
translationKey: getting-started-with-astro-5
featured: true
draft: false
tags:
  - astro
  - tutoriel
  - web
description: Un guide pratique de 10 minutes sur Astro 5 — collections de contenus, server islands et le nouveau pipeline d'images.
---

Astro 5 apporte son lot de fonctionnalités qui changent la manière dont les sites basés sur le contenu sont construits. Cet article vous présente les plus utiles avec du code que vous pouvez copier.

## Table des matières

## Installation et initialisation

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

Le CLI vous posera quelques questions — choisissez **Empty** pour un démarrage propre, puis ajoutez des intégrations au fur et à mesure.

## Les collections de contenus, la nouvelle méthode

Définissez une collection dans `src/content.config.ts` :

```ts
import { defineCollection, z } from "astro:content";
import { glob } from "astro:loaders";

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

Trois points à noter :

1. Le nouveau chargeur `glob` remplace l'ancienne convention « fichiers dans `src/content/<col>/` ». Vous pouvez placer du Markdown n'importe où.
2. Les schémas utilisent Zod — les fautes de frappe dans le frontmatter deviennent des erreurs de build.
3. `astro sync` régénère les types dès que vous modifiez le schéma.

## Server islands

Les server islands vous permettent de différer les composants lents jusqu'à ce que la structure statique (shell) soit rendue. Marquez un composant avec `server:defer` et fournissez un fallback :

```astro
---
import LiveMetrics from "@/components/LiveMetrics.astro";
---
<LiveMetrics server:defer>
  <p slot="fallback">Chargement des métriques…</p>
</LiveMetrics>
```

La page statique est envoyée en premier ; l'île arrive ensuite en streaming. Aucun JavaScript côté client n'est nécessaire pour l'hydratation.

## Images responsives

Le nouveau pipeline d'images génère automatiquement des `srcset` réactifs :

```astro
---
import { Image } from "astro:assets";
import hero from "@/assets/hero.jpg";
---
<Image src={hero} alt="Hero" widths={[400, 800, 1200]} sizes="100vw" />
```

`@resvg/resvg-js` et `sharp` gèrent le travail au moment du build. Les tailles de sortie sont déterministes, ce qui facilite la mise en cache.

## Lectures complémentaires

- [Documentation Astro — Collections de contenus](https://docs.astro.build/en/guides/content-collections/)
- [Documentation Astro — Server islands](https://docs.astro.build/en/guides/server-islands/)

C'est tout pour ce tour d'horizon de 10 minutes. Le reste du framework est globalement identique à Astro 4, vos connaissances actuelles sont donc parfaitement transférables.
