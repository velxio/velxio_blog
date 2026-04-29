#!/usr/bin/env node
/**
 * Scaffolds a new post in all supported locales.
 *
 * Usage:
 *   npm run new -- "my-post-slug"
 *   npm run new -- "my-post-slug" --title "My Post"
 *
 * Creates one .md file per locale under src/data/blog/<locale>/, all sharing
 * the same translationKey so the language switcher and hreflang tags can
 * link them. Each file has a localized title placeholder so you can grep
 * them later (e.g. `[ES] My Post`) and edit only the bodies.
 */
import { mkdir, writeFile, access } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const BLOG_DIR = join(ROOT, "src/data/blog");

/** Per-locale defaults: subfolder, title prefix and a plain "TODO" placeholder. */
const LOCALES = [
  { code: "en", titlePrefix: "[EN]", todo: "TODO: write content in English." },
  { code: "es", titlePrefix: "[ES]", todo: "TODO: escribir contenido en español." },
  { code: "pt-br", titlePrefix: "[PT-BR]", todo: "TODO: escrever conteúdo em português." },
  { code: "it", titlePrefix: "[IT]", todo: "TODO: scrivere il contenuto in italiano." },
  { code: "fr", titlePrefix: "[FR]", todo: "TODO: rédiger le contenu en français." },
  { code: "zh-cn", titlePrefix: "[ZH-CN]", todo: "TODO: 用简体中文撰写内容。" },
  { code: "de", titlePrefix: "[DE]", todo: "TODO: Inhalt auf Deutsch schreiben." },
  { code: "ja", titlePrefix: "[JA]", todo: "TODO: 日本語で内容を書く。" },
  { code: "ru", titlePrefix: "[RU]", todo: "TODO: написать содержание на русском." },
];

function parseArgs(argv) {
  const args = { positional: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--title") args.title = argv[++i];
    else if (a === "--slug") args.slug = argv[++i];
    else if (a.startsWith("--")) {
      console.warn(`Unknown flag: ${a}`);
    } else {
      args.positional.push(a);
    }
  }
  if (!args.slug && args.positional.length > 0) args.slug = args.positional[0];
  return args;
}

function slugify(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function exists(p) {
  try {
    await access(p);
    return true;
  } catch {
    return false;
  }
}

function frontmatter({ titlePrefix, baseTitle, slug, todo, isoDate }) {
  return `---
author: Velxio
pubDatetime: ${isoDate}
title: "${titlePrefix} ${baseTitle}"
translationKey: ${slug}
featured: false
draft: true
tags:
  - others
description: "${todo}"
---

${todo}
`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.slug) {
    console.error(
      "Usage: npm run new -- <slug> [--title \"Post title\"]\n" +
        "Example: npm run new -- my-first-post --title \"My first post\""
    );
    process.exit(1);
  }
  const slug = slugify(args.slug);
  if (!slug) {
    console.error("Slug is empty after slugifying. Try a different value.");
    process.exit(1);
  }
  const baseTitle = args.title || slug.replace(/-/g, " ");
  const isoDate = new Date().toISOString();

  let createdCount = 0;
  let skippedCount = 0;

  for (const locale of LOCALES) {
    const dir = join(BLOG_DIR, locale.code);
    const file = join(dir, `${slug}.md`);
    await mkdir(dir, { recursive: true });
    if (await exists(file)) {
      console.log(`✗ ${locale.code}/${slug}.md already exists — skipped`);
      skippedCount++;
      continue;
    }
    const content = frontmatter({
      titlePrefix: locale.titlePrefix,
      baseTitle,
      slug,
      todo: locale.todo,
      isoDate,
    });
    await writeFile(file, content, "utf8");
    console.log(`✓ ${locale.code}/${slug}.md`);
    createdCount++;
  }

  console.log("");
  console.log(
    `Done. ${createdCount} created, ${skippedCount} skipped (already existed).`
  );
  console.log(
    `Edit the files in src/data/blog/<locale>/${slug}.md and set draft: false to publish.`
  );
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
