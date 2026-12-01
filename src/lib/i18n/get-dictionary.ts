import 'server-only';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';

const dictionaries: Record<Locale, () => Promise<Dictionary>> = {
  en: () => import('@/lib/i18n/en').then((module) => module.en),
  lv: () => import('@/lib/i18n/lv').then((module) => module.lv),
  ru: () => import('@/lib/i18n/ru').then((module) => module.ru),
};

/** The dictionary of a language. Read it in a server component and pass down what a part needs. */
export const getDictionary = (locale: Locale): Promise<Dictionary> => dictionaries[locale]();
