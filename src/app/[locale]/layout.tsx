import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SchemeScript } from '@nativefirst/ui';
import '@nativefirst/ui/styles.css';
import '@/app/globals.css';
import { MessagesProvider } from '@/components/providers/messages-provider';
import { AppProviders } from '@/components/providers/app-providers';
import { SiteFrame } from '@/components/page-layout/site-frame';
import { env } from '@/lib/env';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale, LOCALES } from '@/lib/i18n/locales';

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

// A locale that is not in `LOCALES` is a 404 by the `notFound()` calls below (Cache Components
// allows no `dynamicParams`). The proxy puts a language in front of an address that has none,
// and `next.config.ts` (`rewrites`) answers an address with a dot and no language itself.

export const generateMetadata = async ({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { site } = await getDictionary(locale);
  return {
    metadataBase: new URL(env.SITE_URL),
    title: { default: site.name, template: `%s | ${site.name}` },
  };
};

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  return (
    <html lang={locale} suppressHydrationWarning>
      <body>
        {/* First in the body, so it runs before anything is painted: a route file may hold no
            `<head>`. It sets the visitor's stored scheme on <html>, hence suppressHydrationWarning. */}
        <SchemeScript />
        <AppProviders labels={dictionary.ui}>
          <MessagesProvider messages={{ locale, status: dictionary.status }}>
            <SiteFrame locale={locale} siteName={dictionary.site.name} text={dictionary.frame}>
              {children}
            </SiteFrame>
          </MessagesProvider>
        </AppProviders>
      </body>
    </html>
  );
}
