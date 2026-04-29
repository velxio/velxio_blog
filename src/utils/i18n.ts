import {
  DEFAULT_LOCALE,
  LOCALES,
  type Locale,
} from "@/i18n/config";

/**
 * Detect the locale from a URL pathname.
 * Default-locale routes don't have a prefix → returns DEFAULT_LOCALE.
 */
export function getLocaleFromPath(pathname: string): Locale {
  const segments = pathname.split("/").filter(Boolean);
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
 * Build a URL path with the appropriate locale prefix.
 * Default locale → no prefix.
 */
export function localizedPath(path: string, locale: Locale): string {
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  if (locale === DEFAULT_LOCALE) return cleanPath;
  return `/${locale}${cleanPath === "/" ? "" : cleanPath}`;
}

/**
 * Strip the locale prefix from a path so we can re-localize it for another
 * language. Returns a path that always starts with `/`.
 */
export function stripLocaleFromPath(pathname: string): string {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length === 0) return "/";
  const first = segments[0].toLowerCase();
  if ((LOCALES as readonly string[]).includes(first) && first !== DEFAULT_LOCALE) {
    const rest = segments.slice(1);
    return rest.length === 0 ? "/" : `/${rest.join("/")}`;
  }
  return `/${segments.join("/")}`;
}
