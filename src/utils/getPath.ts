import { BLOG_PATH } from "@/content.config";
import { slugifyStr } from "./slugify";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/config";

const BASE = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");

/**
 * Get the URL path of a blog post, including its locale prefix
 * (no prefix for the default locale).
 *
 * The blog file layout is:
 *   src/data/blog/<locale>/<slug>.md
 *   src/data/blog/<locale>/<sub>/<slug>.md
 *
 * Examples (defaultLocale = "en"):
 *   src/data/blog/en/welcome.md       → /posts/welcome
 *   src/data/blog/es/bienvenida.md    → /es/posts/bienvenida
 *   src/data/blog/fr/2026/foo.md      → /fr/posts/2026/foo
 */
export function getPath(
  id: string,
  filePath: string | undefined,
  includeBase = true
) {
  const allSegments =
    filePath
      ?.replace(BLOG_PATH, "")
      .split("/")
      .filter(p => p !== "")
      .filter(p => !p.startsWith("_"))
      .slice(0, -1) // drop the file name
      .map(seg => slugifyStr(seg)) ?? [];

  // First segment must be the locale.
  let locale: Locale = DEFAULT_LOCALE;
  let pathSegments = allSegments;
  if (
    allSegments.length > 0 &&
    (LOCALES as readonly string[]).includes(allSegments[0])
  ) {
    locale = allSegments[0] as Locale;
    pathSegments = allSegments.slice(1);
  }

  const localePrefix = locale === DEFAULT_LOCALE ? "" : `/${locale}`;
  const sectionPath = includeBase ? "/posts" : "";
  // The Astro `base` config (e.g. "/blog") must prefix every public URL but
  // NOT the slug-only form used by getStaticPaths.
  const sitePrefix = includeBase ? BASE : "";

  // Take only the file name from the id (`en/welcome` → `welcome`).
  const slug = id.split("/").pop() ?? id;

  if (pathSegments.length < 1) {
    if (!includeBase) {
      // Used by getStaticPaths to build params.slug — only the slug parts,
      // never the locale prefix, "/posts", or the site base.
      return slug;
    }
    return `${sitePrefix}${localePrefix}${sectionPath}/${slug}`;
  }

  if (!includeBase) {
    return [...pathSegments, slug].join("/");
  }
  return `${sitePrefix}${localePrefix}${sectionPath}/${[...pathSegments, slug].join("/")}`;
}
