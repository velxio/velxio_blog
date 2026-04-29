---
author: Velxio
pubDatetime: 2026-04-25T09:30:00Z
title: Astro 5 入门指南
translationKey: getting-started-with-astro-5
featured: true
draft: false
tags:
  - astro
  - 教程
  - 网页
description: Astro 5 实用 10 分钟快速入门——涵盖内容集合 (content collections)、服务器岛 (server islands) 以及全新的图像管线。
---

Astro 5 发布了一系列改变内容驱动网站构建方式的新特性。本文将通过一些可直接复制的代码示例，带你了解其中最实用的功能。

## 目录

## 安装与启动

```bash
npm create astro@latest my-site
cd my-site
npm run dev
```

命令行界面 (CLI) 会提出几个问题——选择 **Empty** 以获得最干净的起点，然后根据需要逐步添加集成。

## 内容集合：新方式

在 `src/content.config.ts` 中定义一个集合：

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

需要注意的三点：

1. 全新的 `glob` 加载器取代了旧的“文件必须位于 `src/content/<col>/`”的约定。你现在可以将 Markdown 放在任何地方。
2. Schema 使用 Zod 构建——Frontmatter 中的拼写错误将导致构建失败。
3. 每当你修改 Schema 时，`astro sync` 都会重新生成类型。

## 服务器岛 (Server islands)

服务器岛允许你将加载缓慢的组件延迟到静态外壳渲染之后。通过 `server:defer` 标记组件并提供一个回退 (fallback) 内容：

```astro
---
import LiveMetrics from "@/components/LiveMetrics.astro";
---
<LiveMetrics server:defer>
  <p slot="fallback">正在加载指标…</p>
</LiveMetrics>
```

静态页面会率先发布；随后岛屿 (island) 会以流式方式载入。无需客户端 JavaScript 进行注水 (hydration)。

## 响应式图像

全新的图像管线会自动生成响应式 `srcset`：

```astro
---
import { Image } from "astro:assets";
import hero from "@/assets/hero.jpg";
---
<Image src={hero} alt="Hero" widths={[400, 800, 1200]} sizes="100vw" />
```

`@resvg/resvg-js` 和 `sharp` 会在构建时处理这些工作。输出尺寸是确定的，因此缓存处理非常简单。

## 下一步阅读

- [Astro 文档 — 内容集合](https://docs.astro.build/en/guides/content-collections/)
- [Astro 文档 — 服务器岛](https://docs.astro.build/en/guides/server-islands/)

以上就是 10 分钟的快速导览。框架的其他部分与 Astro 4 基本一致，因此现有的知识可以无缝衔接。
