'use client';

import { LanguageSwitcher } from '@/components/page-layout/site-frame/components/site-header/components/language-switcher';
import { useCurrentSearch } from '@/hooks/site-header.hook';
import type { Locale } from '@/lib/i18n/locales';

/**
 * The switcher that keeps the query string. Reading it opts out of static
 * rendering, so it is rendered inside a Suspense boundary, with the switcher
 * without a query as its fallback: static pages stay static.
 */
export const LanguageSwitcherWithQuery = ({
  label,
  locale,
  variant,
}: {
  label: string;
  locale: Locale;
  variant?: 'menu' | 'switch';
}) => (
  <LanguageSwitcher label={label} locale={locale} search={useCurrentSearch()} variant={variant} />
);
