import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { getPath } from "@/utils/getPath";
import getSortedPosts from "@/utils/getSortedPosts";
import { SITE } from "@/config";
import { NON_DEFAULT_LOCALES, type Locale } from "@/i18n/config";
import { t } from "@/i18n/ui";

export async function getStaticPaths() {
  return NON_DEFAULT_LOCALES.map(lang => ({ params: { lang } }));
}

export async function GET({ params }: { params: { lang: Locale } }) {
  const locale = params.lang;
  const strings = t(locale);
  const posts = await getCollection("blog");
  const sortedPosts = getSortedPosts(posts, locale);
  return rss({
    title: `${SITE.title} — ${strings.pageTitlePosts}`,
    description: SITE.desc,
    site: SITE.website,
    items: sortedPosts.map(({ data, id, filePath }) => ({
      link: getPath(id, filePath),
      title: data.title,
      description: data.description,
      pubDate: new Date(data.modDatetime ?? data.pubDatetime),
    })),
  });
}
