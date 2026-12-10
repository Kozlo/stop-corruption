'use client';

import { LanguageMenu } from '@nativefirst/ui';
import { useLanguageLinks } from '@/hooks/site-header.hook';
import type { Locale } from '@/lib/i18n/locales';

/**
 * The languages for the page the visitor is on, with `search` kept in each link: a menu in
 * the header's bar, or every language at once (`switch`) in the foot of the phone menu.
 */
export const LanguageSwitcher = ({
  label,
  locale,
  search,
  variant = 'menu',
}: {
  label: string;
  locale: Locale;
  search: string;
  variant?: 'menu' | 'switch';
}) => (
  <LanguageMenu
    label={label}
    current={locale}
    languages={useLanguageLinks({ search })}
    variant={variant}
  />
);
