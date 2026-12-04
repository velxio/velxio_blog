import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";
import { SITE } from "@/config";
import { LOCALES } from "@/i18n/config";

export const BLOG_PATH = "src/data/blog";

const blog = defineCollection({
  loader: glob({ pattern: "**/[^_]*.md", base: `./${BLOG_PATH}` }),
  schema: () =>
    z.object({
      // One author key, or a list for a post written by several people.
      // Keys resolve against src/data/authors.ts.
      author: z
        .union([z.string(), z.array(z.string()).nonempty()])
        .default(SITE.author),
      pubDatetime: z.date(),
      modDatetime: z.date().optional().nullable(),
      title: z.string(),
      featured: z.boolean().optional(),
      draft: z.boolean().optional(),
      tags: z.array(z.string()).default(["others"]),
      // String only: paths under public/ (e.g. "/blog-shots/.../circuit.webp")
      // or absolute URLs. The previous `image().or(z.string())` form always
      // routed through Astro's local-asset pipeline and rejected public/
      // paths with ImageNotFound at build time. Card.astro renders a string
      // ogImage as <img src=...>, which is what we want for already-optimized
      // public assets.
      ogImage: z.string().optional(),
      description: z.string(),
      canonicalURL: z.string().optional(),
      hideEditPost: z.boolean().optional(),
      timezone: z.string().optional(),
      /**
       * Optional override; usually inferred from the folder name.
       * Useful for type-checking and explicit intent.
       */
      language: z.enum(LOCALES).optional(),
      /**
       * Stable identifier shared across all language variants of the same
       * article. Used to link translations together (language switcher,
       * hreflang tags, etc.).
       */
      translationKey: z.string(),
    }),
});

export const collections = { blog };
