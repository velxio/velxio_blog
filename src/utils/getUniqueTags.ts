import type { CollectionEntry } from "astro:content";
import { slugifyStr } from "./slugify";
import postFilter from "./postFilter";
import { getLocaleFromFilePath } from "./i18n";
import type { Locale } from "@/i18n/config";

interface Tag {
  tag: string;
  tagName: string;
}

const getUniqueTags = (
  posts: CollectionEntry<"blog">[],
  locale?: Locale
) => {
  const tags: Tag[] = posts
    .filter(postFilter)
    .filter(p => (locale ? getLocaleFromFilePath(p.filePath) === locale : true))
    .flatMap(post => post.data.tags)
    .map(tag => ({ tag: slugifyStr(tag), tagName: tag }))
    .filter(
      (value, index, self) =>
        self.findIndex(tag => tag.tag === value.tag) === index
    )
    .sort((tagA, tagB) => tagA.tag.localeCompare(tagB.tag));
  return tags;
};

export default getUniqueTags;
