import NextLink from 'next/link';
import type { ReactNode } from 'react';
import { Footer, Link, PageLayout } from '@nativefirst/ui';
import { SiteHeader } from './components/site-header';
import { SiteLogo } from './components/site-logo';
import { CONTACT_ID, REPO_URL, SOURCE_URLS } from '@/constants/app';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';
import { listPath } from '@/utils/list-href';

/** The frame of every page: skip link, sticky header, the page, footer with the sources. */
export const SiteFrame = ({
  locale,
  siteName,
  text,
  children,
}: {
  locale: Locale;
  siteName: string;
  text: Dictionary['frame'];
  children: ReactNode;
}) => (
  <PageLayout
    skipLinkLabel={text.skipToContent}
    header={
      <SiteHeader
        appName={siteName}
        locale={locale}
        items={[
          { label: text.contracts, href: listPath({ locale }) },
          { label: text.views, href: `/${locale}/flags` },
          { label: text.about, href: `/${locale}/about` },
        ]}
        labels={{ mainNav: text.mainNav, menu: text.menu, language: text.language }}
      />
    }
    footer={
      <Footer
        navLabel={text.footerNav}
        logo={
          <Link as={NextLink} href={`/${locale}`} tone="inherit" underline="hover">
            <SiteLogo name={siteName} />
          </Link>
        }
        tagline={text.footerTagline}
        copyright={text.footerNote}
        externalLabel={text.externalLabel}
        columns={[
          {
            title: text.footerSources,
            links: [
              { label: text.sourceIub, href: SOURCE_URLS.iub, external: true },
              { label: text.sourceRegister, href: SOURCE_URLS.register, external: true },
            ],
          },
          {
            title: text.footerProject,
            links: [
              { label: text.contracts, href: listPath({ locale }) },
              { label: text.views, href: `/${locale}/flags` },
              { label: text.about, href: `/${locale}/about` },
              { label: text.contact, href: `/${locale}/about#${CONTACT_ID}` },
              { label: text.sourceRepo, href: REPO_URL, external: true },
            ],
          },
        ]}
        linkAs={NextLink}
      />
    }
  >
    {children}
  </PageLayout>
);
