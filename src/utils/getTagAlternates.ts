import type { CollectionEntry } from "astro:content";
import { SITE } from "@/config";
import { LOCALES, type Locale } from "@/i18n/config";
import getPostsByTag from "./getPostsByTag";
import getUniqueTags from "./getUniqueTags";
import { localizedPath } from "./i18n";

/** For one tag slug, the last page number each locale actually builds. */
export type TagPageCounts = Partial<Record<Locale, number>>;

/** Every tag slug in the collection, mapped to its per-locale page counts. */
export type TagLocaleIndex = Map<string, TagPageCounts>;

/**
 * Index of which locales publish which tag pages, built once per build.
 *
 * A tag page only exists in the locales whose own posts carry that tag —
 * `getUniqueTags(posts, locale)` filters by locale — so a tag only Russian
 * posts use has no French page. `getStaticPaths` builds this once and hands
 * each page its own slice through props; resolving it per page instead would
 * re-scan the whole collection a thousand times over.
 */
export function buildTagLocaleIndex(
  posts: CollectionEntry<"blog">[]
): TagLocaleIndex {
  const index: TagLocaleIndex = new Map();

  for (const locale of LOCALES) {
    for (const { tag } of getUniqueTags(posts, locale)) {
      const lastPage = Math.max(
        1,
        Math.ceil(getPostsByTag(posts, tag, locale).length / SITE.postPerPage)
      );
      const counts = index.get(tag) ?? {};
      counts[locale] = lastPage;
      index.set(tag, counts);
    }
  }

  return index;
}

/**
 * URLs of the tag pages that were actually built, keyed by locale.
 *
 * Layout.astro and LanguageSwitcher.astro otherwise fall back to re-localizing
 * the current path for all nine locales, which on a tag page points at URLs
 * that were never built: Search Console filed 266 of them as soft 404 on
 * 2026-10-11, each one reached through the page's own hreflang cluster and
 * language menu. Passing this map keeps both surfaces to real pages.
 *
 * `page` is 1-based to match Astro's `paginate()` — page 1 is `/tags/<tag>/`,
 * later ones `/tags/<tag>/<n>/` — so a locale also has to carry enough posts
 * under the tag to reach the page being rendered. URLs keep the trailing
 * slash that the sitemap and the canonical use, so all three agree.
 */
export function getTagAlternates(
  counts: TagPageCounts,
  tag: string,
  page = 1
): Partial<Record<Locale, string>> {
  const alternates: Partial<Record<Locale, string>> = {};

  for (const locale of LOCALES) {
    const lastPage = counts[locale];
    if (lastPage === undefined || page > lastPage) continue;
    alternates[locale] = localizedPath(
      page > 1 ? `/tags/${tag}/${page}/` : `/tags/${tag}/`,
      locale
    );
  }

  return alternates;
}
