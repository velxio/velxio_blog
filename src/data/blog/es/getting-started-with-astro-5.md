---
author: Velxio
pubDatetime: 2026-04-25T09:30:00Z
title: Primeros pasos con Astro 5
translationKey: getting-started-with-astro-5
featured: true
draft: false
tags:
  - astro
  - tutorial
  - web
description: Una guía práctica de 10 minutos sobre Astro 5 — colecciones de contenido, server islands y el nuevo pipeline de imágenes.
---

Astro 5 llega con varias funcionalidades que cambian la forma en que se construyen los sitios basados en contenido. Este post te guiará a través de las más útiles con código que puedes copiar.

## Tabla de contenidos

## Instalación y configuración inicial

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

La CLI te hará algunas preguntas; elige **Empty** para un comienzo más limpio y luego ve añadiendo integraciones a medida que las necesites.

## Colecciones de contenido, la nueva forma

Define una colección en `src/content.config.ts`:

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

Tres cosas a tener en cuenta:

1. El nuevo loader `glob` sustituye a la antigua convención de "archivos en `src/content/<col>/`". Ahora puedes colocar el Markdown en cualquier lugar.
2. Los esquemas son Zod: los errores tipográficos en el frontmatter se convierten en errores de compilación.
3. `astro sync` regenera los tipos cada vez que cambias el esquema.

## Server islands

Las server islands te permiten posponer los componentes lentos hasta que el shell estático se haya renderizado. Marca un componente con `server:defer` y proporciona un fallback:

```astro
---
import LiveMetrics from "@/components/LiveMetrics.astro";
---
<LiveMetrics server:defer>
  <p slot="fallback">Cargando métricas…</p>
</LiveMetrics>
```

La página estática se envía primero; la isla se transmite (streams) después. No se necesita JavaScript en el lado del cliente para la hidratación.

## Imágenes adaptables

El nuevo pipeline de imágenes genera automáticamente el `srcset` adaptable:

```astro
---
import { Image } from "astro:assets";
import hero from "@/assets/hero.jpg";
---
<Image src={hero} alt="Hero" widths={[400, 800, 1200]} sizes="100vw" />
```

`@resvg/resvg-js` y `sharp` se encargan del trabajo en tiempo de compilación. Los tamaños de salida son deterministas, por lo que el almacenamiento en caché es sencillo.

## Qué leer a continuación

- [Documentación de Astro — Colecciones de contenido](https://docs.astro.build/en/guides/content-collections/)
- [Documentación de Astro — Server islands](https://docs.astro.build/en/guides/server-islands/)

Este es el recorrido de 10 minutos. El resto del framework es prácticamente igual que en Astro 4, por lo que los conocimientos previos se transfieren sin problemas.
