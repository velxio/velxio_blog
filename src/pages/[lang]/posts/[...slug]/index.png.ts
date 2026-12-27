import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import postFilter from "@/utils/postFilter";
import { getPath } from "@/utils/getPath";
import { getLocaleFromFilePath } from "@/utils/i18n";
import { generateOgImageForPost } from "@/utils/generateOgImages";
import { SITE } from "@/config";
import { NON_DEFAULT_LOCALES } from "@/i18n/config";

export async function getStaticPaths() {
  if (!SITE.dynamicOgImage) return [];

  const posts = await getCollection("blog").then(p =>
    p.filter(post => postFilter(post) && !post.data.ogImage)
  );

  return posts
    .filter(p => {
      const loc = getLocaleFromFilePath(p.filePath);
      return (NON_DEFAULT_LOCALES as readonly string[]).includes(loc);
    })
    .map(post => ({
      params: {
        lang: getLocaleFromFilePath(post.filePath),
        slug: getPath(post.id, post.filePath, false),
      },
      props: post,
    }));
}

export const GET: APIRoute = async ({ props }) => {
  if (!SITE.dynamicOgImage) {
    return new Response(null, { status: 404, statusText: "Not found" });
  }
  const buffer = await generateOgImageForPost(props as CollectionEntry<"blog">);
  return new Response(new Uint8Array(buffer), {
    headers: { "Content-Type": "image/png" },
  });
};
