import type { CollectionEntry } from "astro:content";
import getSortedPosts from "./getSortedPosts";
import { slugifyAll } from "./slugify";
import type { Locale } from "@/i18n/config";

const getPostsByTag = (
  posts: CollectionEntry<"blog">[],
  tag: string,
  locale?: Locale
) =>
  getSortedPosts(
    posts.filter(post => slugifyAll(post.data.tags).includes(tag)),
    locale
  );

export default getPostsByTag;
