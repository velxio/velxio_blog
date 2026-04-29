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
] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";

type LocaleMeta = {
  /** English label (for ARIA / fallback) */
  label: string;
  /** Native name shown in the language switcher */
  nativeName: string;
  /** Value for the html `lang` attribute (BCP 47) */
  htmlLang: string;
  /** Text direction */
  dir: "ltr" | "rtl";
  /** og:locale value */
  ogLocale: string;
};

export const LOCALE_META: Record<Locale, LocaleMeta> = {
  en: {
    label: "English",
    nativeName: "English",
    htmlLang: "en",
    dir: "ltr",
    ogLocale: "en_US",
  },
  es: {
    label: "Spanish",
    nativeName: "Español",
    htmlLang: "es",
    dir: "ltr",
    ogLocale: "es_ES",
  },
  "pt-br": {
    label: "Portuguese (Brazil)",
    nativeName: "Português (BR)",
    htmlLang: "pt-BR",
    dir: "ltr",
    ogLocale: "pt_BR",
  },
  it: {
    label: "Italian",
    nativeName: "Italiano",
    htmlLang: "it",
    dir: "ltr",
    ogLocale: "it_IT",
  },
  fr: {
    label: "French",
    nativeName: "Français",
    htmlLang: "fr",
    dir: "ltr",
    ogLocale: "fr_FR",
  },
  "zh-cn": {
    label: "Chinese (Simplified)",
    nativeName: "简体中文",
    htmlLang: "zh-CN",
    dir: "ltr",
    ogLocale: "zh_CN",
  },
  de: {
    label: "German",
    nativeName: "Deutsch",
    htmlLang: "de",
    dir: "ltr",
    ogLocale: "de_DE",
  },
  ja: {
    label: "Japanese",
    nativeName: "日本語",
    htmlLang: "ja",
    dir: "ltr",
    ogLocale: "ja_JP",
  },
  ru: {
    label: "Russian",
    nativeName: "Русский",
    htmlLang: "ru",
    dir: "ltr",
    ogLocale: "ru_RU",
  },
};

/** Locales other than the default (used when generating [lang] routes). */
export const NON_DEFAULT_LOCALES = LOCALES.filter(
  l => l !== DEFAULT_LOCALE
) as ReadonlyArray<Exclude<Locale, typeof DEFAULT_LOCALE>>;
