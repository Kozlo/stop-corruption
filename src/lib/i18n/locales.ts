export const LOCALES = ['lv', 'en', 'ru'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

/** Each language's name in that language, for the language menu. */
export const LANGUAGE_NAMES: Record<Locale, string> = {
  en: 'English',
  lv: 'Latviešu',
  ru: 'Русский',
};

export const isLocale = (value: string): value is Locale =>
  LOCALES.some((locale) => locale === value);
