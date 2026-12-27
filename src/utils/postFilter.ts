import type { CollectionEntry } from "astro:content";
import { SITE } from "@/config";

/** Out of the build until its day: the page, the lists, the feed and the sitemap. */
const postFilter = ({ data }: CollectionEntry<"blog">) => {
  const isPublishTimePassed =
    Date.now() >
    new Date(data.pubDatetime).getTime() - SITE.scheduledPostMargin;
  return !data.draft && (import.meta.env.DEV || isPublishTimePassed);
};

export default postFilter;
