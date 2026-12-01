import NextLink from 'next/link';
import type { ReactNode } from 'react';
import { Footer, PageLayout } from '@nativefirst/ui';
import { SiteHeader } from '@/components/site-header';
import { APP_NAME } from '@/constants/app';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';

/** The frame of every page: skip link, sticky header, the page, footer. */
export const SiteFrame = ({
  locale,
  text,
  children,
}: {
  locale: Locale;
  text: Dictionary['frame'];
  children: ReactNode;
}) => {
  const links = [
    { label: text.home, href: `/${locale}` },
    { label: text.items, href: `/${locale}/items` },
  ];
  return (
    <PageLayout
      skipLinkLabel={text.skipToContent}
      header={
        <SiteHeader
          appName={APP_NAME}
          locale={locale}
          items={links}
          labels={{ mainNav: text.mainNav, menu: text.menu, language: text.language }}
        />
      }
      footer={
        <Footer
          navLabel={text.footerNav}
          brand={APP_NAME}
          bottom={text.footerNote}
          columns={[{ title: text.footerTitle, links }]}
          linkAs={NextLink}
        />
      }
    >
      {children}
    </PageLayout>
  );
};
