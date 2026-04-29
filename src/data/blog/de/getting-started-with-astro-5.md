---
author: Velxio
pubDatetime: 2026-04-25T09:30:00Z
title: Erste Schritte mit Astro 5
translationKey: getting-started-with-astro-5
featured: true
draft: false
tags:
  - astro
  - Tutorial
  - Web
description: Ein praktischer 10-minütiger Überblick über Astro 5 — Content Collections, Server Islands und die neue Image-Pipeline.
---

Astro 5 enthält eine Reihe von Funktionen, die die Erstellung inhaltsgetriebener Websites verändern. Dieser Beitrag führt Sie durch die nützlichsten Neuerungen, inklusive Codebeispielen zum Kopieren.

## Inhaltsverzeichnis

## Installation und Einrichtung

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

Das CLI wird ein paar Fragen stellen – wählen Sie **Empty** für den saubersten Start und fügen Sie dann nach Bedarf Integrationen hinzu.

## Content Collections: Der neue Weg

Definieren Sie eine Collection in `src/content.config.ts`:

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

Drei Dinge, die auffallen:

1. Der neue `glob` Loader ersetzt die alte Konvention „Dateien in `src/content/<col>/`“. Sie können Markdown überall ablegen.
2. Schemas basieren auf Zod — Tippfehler im Frontmatter führen zu Build-Fehlern.
3. `astro sync` regeneriert die Typen, wann immer Sie das Schema ändern.

## Server Islands

Server Islands ermöglichen es Ihnen, langsame Komponenten zu verzögern, bis die statische Shell gerendert wurde. Markieren Sie eine Komponente mit `server:defer` und stellen Sie ein Fallback bereit:

```astro
---
import LiveMetrics from "@/components/LiveMetrics.astro";
---
<LiveMetrics server:defer>
  <p slot="fallback">Metriken werden geladen…</p>
</LiveMetrics>
```

Die statische Seite wird zuerst ausgeliefert; die Island wird anschließend nachgeladen (Streaming). Kein clientseitiges JavaScript für die Hydrierung erforderlich.

## Responsive Bilder

Die neue Image-Pipeline generiert automatisch responsive `srcset`:

```astro
---
import { Image } from "astro:assets";
import hero from "@/assets/hero.jpg";
---
<Image src={hero} alt="Hero-Bild" widths={[400, 800, 1200]} sizes="100vw" />
```

`@resvg/resvg-js` und `sharp` erledigen die Arbeit zur Build-Zeit. Die Ausgabegrößen sind deterministisch, was das Caching vereinfacht.

## Was man als Nächstes lesen sollte

- [Astro-Dokumentation — Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [Astro-Dokumentation — Server Islands](https://docs.astro.build/en/guides/server-islands/)

Das war der 10-minütige Rundgang. Der Rest des Frameworks ist größtenteils identisch mit Astro 4, sodass vorhandenes Wissen problemlos übernommen werden kann.
