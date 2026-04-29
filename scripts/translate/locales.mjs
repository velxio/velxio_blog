/**
 * Locale list used by the translation scripts.
 *
 * Keep in sync with src/i18n/config.ts. Both files share the same 9 codes;
 * if you add a locale, update BOTH.
 */
export const LOCALES = [
  "en",
  "es",
  "pt-br",
  "it",
  "fr",
  "zh-cn",
  "de",
  "ja",
  "ru",
];

export const SOURCE_LOCALE = "en";

export const TARGET_LOCALES = LOCALES.filter(l => l !== SOURCE_LOCALE);

/** Human-readable names used inside the LLM prompt. */
export const LOCALE_NAMES = {
  en: "English",
  es: "Spanish (Spain)",
  "pt-br": "Brazilian Portuguese",
  it: "Italian",
  fr: "French",
  "zh-cn": "Simplified Chinese",
  de: "German",
  ja: "Japanese",
  ru: "Russian",
};
