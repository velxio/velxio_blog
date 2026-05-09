import {
  DEFAULT_LOCALE,
  LOCALES,
  type Locale,
} from "@/i18n/config";

/**
 * The base URL configured in `astro.config.ts` (e.g. "/blog/" when the
 * blog is mounted at velxio.dev/blog). Astro guarantees a trailing slash
 * here; we strip it so we can compose paths cleanly. When the blog is
 * served from the domain root, `BASE` is the empty string.
 */
const BASE = (import.meta.env.BASE_URL || "/").replace(/\/+$/, "");

/**
 * Strip the configured base prefix from a pathname so locale detection
 * and link composition can reason about the locale segment in isolation.
 */
function stripBase(pathname: string): string {
  if (!BASE) return pathname;
  if (pathname === BASE) return "/";
  if (pathname.startsWith(BASE + "/")) return pathname.slice(BASE.length);
  return pathname;
}

/**
 * Detect the locale from a URL pathname. Default-locale routes have no
 * locale prefix, so they return DEFAULT_LOCALE.
 */
export function getLocaleFromPath(pathname: string): Locale {
  const stripped = stripBase(pathname);
  const segments = stripped.split("/").filter(Boolean);
  if (segments.length === 0) return DEFAULT_LOCALE;
  const first = segments[0].toLowerCase();
  if ((LOCALES as readonly string[]).includes(first) && first !== DEFAULT_LOCALE) {
    return first as Locale;
  }
  return DEFAULT_LOCALE;
}

/**
 * Detect the locale of a blog post from its file path.
 * File path is like `src/data/blog/<locale>/<slug>.md`.
 */
export function getLocaleFromFilePath(
  filePath: string | undefined
): Locale {
  if (!filePath) return DEFAULT_LOCALE;
  const normalized = filePath.replace(/\\/g, "/");
  const match = normalized.match(/data\/blog\/([^/]+)\//);
  if (match && (LOCALES as readonly string[]).includes(match[1])) {
    return match[1] as Locale;
  }
  return DEFAULT_LOCALE;
}

/**
 * Detect the locale of a blog post from its content collection ID.
 * The id is the path relative to the collection base, without the extension:
 * e.g. `en/welcome` or `es/bienvenida`.
 */
export function getLocaleFromId(id: string): Locale {
  const first = id.split("/")[0]?.toLowerCase();
  if (first && (LOCALES as readonly string[]).includes(first)) {
    return first as Locale;
  }
  return DEFAULT_LOCALE;
}

/**
 * Build a URL path with the appropriate locale prefix and the configured
 * base. Default locale → no locale prefix.
 */
export function localizedPath(path: string, locale: Locale): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  const localePart =
    locale === DEFAULT_LOCALE
      ? cleanPath
      : `/${locale}${cleanPath === "/" ? "" : cleanPath}`;
  return `${BASE}${localePart}` || "/";
}

/**
 * Strip the locale prefix from a path so we can re-localize it for another
 * language. The base prefix is preserved-stripped invariant: callers always
 * pass paths back into `localizedPath`, which re-applies the base. Returns
 * a path that always starts with `/`.
 */
export function stripLocaleFromPath(pathname: string): string {
  const stripped = stripBase(pathname);
  const segments = stripped.split("/").filter(Boolean);
  if (segments.length === 0) return "/";
  const first = segments[0].toLowerCase();
  if ((LOCALES as readonly string[]).includes(first) && first !== DEFAULT_LOCALE) {
    const rest = segments.slice(1);
    return rest.length === 0 ? "/" : `/${rest.join("/")}`;
  }
  return `/${segments.join("/")}`;
}

/**
 * Prepend the configured base to a domain-rooted path. Useful for static
 * `<link>` and `<a>` hrefs that don't go through `localizedPath` (e.g. the
 * favicon, sitemap, or external-looking absolute paths into the blog).
 */
export function withBase(path: string): string {
  if (!path.startsWith("/")) return path;
  if (!BASE) return path;
  if (path === BASE || path.startsWith(BASE + "/")) return path;
  return `${BASE}${path}`;
}
