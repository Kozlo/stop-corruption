import type { Metadata } from 'next';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/i18n/locales';

/** Every language's address for one page, by language code, with `x-default` for the default language. */
export const languageAlternates = ({ path }: { path: string }): Record<string, string> => ({
  ...Object.fromEntries(LOCALES.map((locale) => [locale, `/${locale}${path}`])),
  'x-default': `/${DEFAULT_LOCALE}${path}`,
});

/**
 * A page's title, description, canonical address and its address in the other
 * languages. The addresses are relative: `metadataBase` (from `SITE_URL`, in the
 * locale layout) makes them absolute.
 */
export const buildPageMetadata = ({
  locale,
  path,
  title,
  description,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
}): Metadata => ({
  title,
  description,
  alternates: { canonical: `/${locale}${path}`, languages: languageAlternates({ path }) },
});
