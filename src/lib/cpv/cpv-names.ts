import 'server-only';
import type { Locale } from '@/lib/i18n/locales';
import type { CpvNames } from '@/types/cpv';

/*
 * The names of the EU's Common Procurement Vocabulary (CPV 2008), one file per language.
 *
 * `lv.json` and `en.json` are the Publications Office's own, every code, taken word for word from
 * the eForms SDK (github.com/OP-TED/eForms-SDK, `translations/code_xx.xml`, the keys `code|name|cpv.…`;
 * licence CC BY 4.0: the page about the data names the source and the licence). The EU has no
 * Russian ones: `ru.json` is this project's own translation of the main groups (two digits) and
 * the groups below them (three digits), and a longer code is called by its group (`cpvName`).
 *
 * Half a megabyte each: read on the server, and given only to server components.
 */
const files: Record<Locale, () => Promise<CpvNames>> = {
  en: () => import('@/lib/cpv/en.json').then((module) => module.default),
  lv: () => import('@/lib/cpv/lv.json').then((module) => module.default),
  ru: () => import('@/lib/cpv/ru.json').then((module) => module.default),
};

/** The names of what is bought, in a language. */
export const getCpvNames = (locale: Locale): Promise<CpvNames> => files[locale]();
