import { usePathname, useSearchParams } from 'next/navigation';
import { LANGUAGE_NAMES, LOCALES, type Locale } from '@/lib/i18n/locales';
import { findCurrentHref, replaceFirstSegment } from '@/utils/path-segments';

/** Which header link is current. */
export const useSiteHeader = ({ hrefs, locale }: { hrefs: string[]; locale: Locale }) => {
  const pathname = usePathname();
  return { currentHref: findCurrentHref({ pathname, hrefs, rootHref: `/${locale}` }) };
};

/** Where each language's link goes: the same page, with `search` (`?q=lamp`, or nothing) kept. */
export const useLanguageLinks = ({ search }: { search: string }) => {
  const pathname = usePathname();
  return LOCALES.map((code: Locale) => ({
    code,
    label: LANGUAGE_NAMES[code],
    href: `${replaceFirstSegment({ pathname, segment: code })}${search}`,
  }));
};

/** The address's query string with its `?`, or an empty string. Needs a Suspense boundary above it. */
export const useCurrentSearch = (): string => {
  const search = useSearchParams().toString();
  return search ? `?${search}` : '';
};
