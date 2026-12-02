'use client';

import NextLink from 'next/link';
import { Suspense } from 'react';
import { AppHeader, Link } from '@nativefirst/ui';
import { LanguageSwitcher } from './components/language-switcher';
import { LanguageSwitcherWithQuery } from './components/language-switcher-with-query';
import { useSiteHeader } from '@/hooks/site-header.hook';
import type { Locale } from '@/lib/i18n/locales';

export interface SiteHeaderProps {
  appName: string;
  locale: Locale;
  items: Array<{ label: string; href: string }>;
  labels: { mainNav: string; menu: string; language: string };
}

/** The sticky header. It is a client component to know the current page, for the marked link and the language links. */
export const SiteHeader = ({ appName, locale, items, labels }: SiteHeaderProps) => {
  const { currentHref } = useSiteHeader({
    hrefs: items.map(({ href }) => href),
    locale,
  });
  return (
    <AppHeader
      sticky
      logo={
        <Link as={NextLink} href={`/${locale}`} tone="inherit" underline="hover">
          {appName}
        </Link>
      }
      items={items}
      currentHref={currentHref}
      navLabel={labels.mainNav}
      menuLabel={labels.menu}
      actions={
        <Suspense fallback={<LanguageSwitcher label={labels.language} locale={locale} search="" />}>
          <LanguageSwitcherWithQuery label={labels.language} locale={locale} />
        </Suspense>
      }
    />
  );
};
