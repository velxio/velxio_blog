import type { CollectionEntry } from "astro:content";
import postFilter from "./postFilter";
import { getLocaleFromFilePath } from "./i18n";
import type { Locale } from "@/i18n/config";

const getSortedPosts = (
  posts: CollectionEntry<"blog">[],
  locale?: Locale
) => {
  return posts
    .filter(postFilter)
    .filter(p => (locale ? getLocaleFromFilePath(p.filePath) === locale : true))
    .sort(
      (a, b) =>
        Math.floor(
          new Date(b.data.modDatetime ?? b.data.pubDatetime).getTime() / 1000
        ) -
        Math.floor(
          new Date(a.data.modDatetime ?? a.data.pubDatetime).getTime() / 1000
        )
    );
};

export default getSortedPosts;
