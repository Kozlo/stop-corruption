'use client';

import { LanguageMenu } from '@nativefirst/ui';
import { useLanguageLinks } from '@/hooks/site-header.hook';
import type { Locale } from '@/lib/i18n/locales';

/** The language menu for the page the visitor is on, with `search` kept in each link. */
export const LanguageSwitcher = ({
  label,
  locale,
  search,
}: {
  label: string;
  locale: Locale;
  search: string;
}) => <LanguageMenu label={label} current={locale} languages={useLanguageLinks({ search })} />;
