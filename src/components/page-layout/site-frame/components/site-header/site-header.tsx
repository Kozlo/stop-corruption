'use client';

import NextLink from 'next/link';
import { Suspense } from 'react';
import { AppHeader, Link, Stack } from '@nativefirst/ui';
import { LanguageSwitcher } from './components/language-switcher';
import { LanguageSwitcherWithQuery } from './components/language-switcher-with-query';
import { SchemeChoice } from './components/scheme-choice';
import { SchemeMenu } from './components/scheme-menu';
import { SiteLogo } from '@/components/page-layout/site-frame/components/site-logo';
import { useSiteHeader } from '@/hooks/site-header.hook';
import type { Locale } from '@/lib/i18n/locales';

export interface SiteHeaderProps {
  appName: string;
  locale: Locale;
  items: Array<{ label: string; href: string }>;
  labels: { mainNav: string; menu: string; language: string };
}

/**
 * The sticky header. It is a client component to know the current page, for the marked link
 * and the language links. The language is a menu in the bar from `md`, and every language at
 * once in the foot of the phone menu (the package's guide: a menu there would open downward,
 * past the foot). The colour scheme (System, Light, Dark), kept in the browser, is one icon
 * button with a menu in the bar (it is seldom changed) and the three by name in the phone menu.
 */
export const SiteHeader = ({ appName, locale, items, labels }: SiteHeaderProps) => {
  const { currentHref } = useSiteHeader({
    hrefs: items.map(({ href }) => href),
    locale,
  });
  const languages = (variant: 'menu' | 'switch') => (
    <Suspense
      fallback={
        <LanguageSwitcher label={labels.language} locale={locale} search="" variant={variant} />
      }
    >
      <LanguageSwitcherWithQuery label={labels.language} locale={locale} variant={variant} />
    </Suspense>
  );
  return (
    <AppHeader
      sticky
      logo={
        <Link as={NextLink} href={`/${locale}`} tone="inherit" underline="none">
          <SiteLogo name={appName} markOnly />
        </Link>
      }
      items={items}
      currentHref={currentHref}
      navLabel={labels.mainNav}
      menuLabel={labels.menu}
      wideActions={
        <Stack direction="row" gap="sm" align="center">
          <SchemeMenu />
          {languages('menu')}
        </Stack>
      }
      menuFoot={
        <Stack gap="md">
          {languages('switch')}
          <SchemeChoice />
        </Stack>
      }
    />
  );
};
