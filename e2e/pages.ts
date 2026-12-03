import { PUBLIC_PATHS } from '@/constants/app';
import { LOCALES, type Locale } from '@/lib/i18n/locales';

export type PublicPage = {
  locale: Locale;
  /** The address of the page, with its language: `/en`, `/lv/items`. */
  path: string;
};

/**
 * Every public page in every language, from the app's own constants: a page
 * added to `PUBLIC_PATHS` or a language added to `LOCALES` is in the list
 * without a change here. Tests that go through the pages read this list.
 */
export const publicPages = (): PublicPage[] =>
  LOCALES.flatMap((locale) => PUBLIC_PATHS.map((path) => ({ locale, path: `/${locale}${path}` })));
