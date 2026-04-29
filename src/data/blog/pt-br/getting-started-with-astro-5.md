---
author: Velxio
pubDatetime: 2026-04-25T09:30:00Z
title: Primeiros passos com o Astro 5
translationKey: getting-started-with-astro-5
featured: true
draft: false
tags:
  - astro
  - tutorial
  - web
description: Um guia prático de 10 minutos sobre o Astro 5 — coleções de conteúdo, server islands e o novo pipeline de imagens.
---

O Astro 5 chega com uma série de recursos que mudam a forma como sites focados em conteúdo são construídos. Este post apresenta os mais úteis com códigos que você pode copiar.

## Sumário

## Instalação e inicialização

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

A CLI fará algumas perguntas — escolha **Empty** para um início mais limpo e adicione as integrações conforme necessário.

## Coleções de conteúdo, o novo jeito

Defina uma coleção em `src/content.config.ts`:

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

Três pontos a observar:

1. O novo loader `glob` substitui a antiga convenção de "arquivos em `src/content/<col>/`". Você pode colocar o Markdown em qualquer lugar.
2. Os schemas são Zod — erros de digitação no frontmatter tornam-se erros de build.
3. O comando `astro sync` gera os tipos novamente sempre que você altera o schema.

## Server islands

As server islands permitem adiar componentes lentos até que a estrutura (shell) estática seja renderizada. Marque um componente com `server:defer` e forneça um fallback:

```astro
---
import LiveMetrics from "@/components/LiveMetrics.astro";
---
<LiveMetrics server:defer>
  <p slot="fallback">Carregando métricas…</p>
</LiveMetrics>
```

A página estática é enviada primeiro; a ilha é carregada via streaming em seguida. Nenhum JavaScript no lado do cliente é necessário para a hidratação.

## Imagens responsivas

O novo pipeline de imagens gera o `srcset` responsivo automaticamente:

```astro
---
import { Image } from "astro:assets";
import hero from "@/assets/hero.jpg";
---
<Image src={hero} alt="Hero" widths={[400, 800, 1200]} sizes="100vw" />
```

`@resvg/resvg-js` e `sharp` cuidam do trabalho em tempo de build. Os tamanhos de saída são determinísticos, facilitando o cache.

## O que ler a seguir

- [Documentação do Astro — Coleções de conteúdo](https://docs.astro.build/en/guides/content-collections/)
- [Documentação do Astro — Server islands](https://docs.astro.build/en/guides/server-islands/)

Este é o tour de 10 minutos. O restante do framework é praticamente igual ao Astro 4, então o conhecimento existente é transferido sem problemas.
