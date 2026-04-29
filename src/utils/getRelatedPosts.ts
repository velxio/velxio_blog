import type { CollectionEntry } from "astro:content";
import postFilter from "./postFilter";
import { getLocaleFromFilePath } from "./i18n";
import type { Locale } from "@/i18n/config";

/**
 * Pick posts related to `current` in the same locale.
 *
 * Ranking:
 *   1. Number of shared tags (more shared → more related).
 *   2. Recency (newer first) as a tie-breaker.
 *
 * If fewer matches than `limit` are found (or the post has no tags),
 * pad the result with the most recent same-locale posts so we always
 * return up to `limit` items when enough exist.
 */
export default function getRelatedPosts(
  current: CollectionEntry<"blog">,
  all: CollectionEntry<"blog">[],
  locale: Locale,
  limit = 3
): CollectionEntry<"blog">[] {
  const currentTags = new Set(current.data.tags ?? []);

  const sameLocale = all
    .filter(postFilter)
    .filter(p => p.id !== current.id)
    .filter(p => getLocaleFromFilePath(p.filePath) === locale);

  const dateOf = (p: CollectionEntry<"blog">) =>
    new Date(p.data.modDatetime ?? p.data.pubDatetime).getTime();

  const ranked = sameLocale
    .map(p => ({
      post: p,
      overlap: (p.data.tags ?? []).filter(t => currentTags.has(t)).length,
      date: dateOf(p),
    }))
    .sort((a, b) => {
      if (b.overlap !== a.overlap) return b.overlap - a.overlap;
      return b.date - a.date;
    });

  return ranked.slice(0, limit).map(r => r.post);
}
