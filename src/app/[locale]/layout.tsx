import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import '@nativefirst/ui/styles.css';
import '@/app/globals.css';
import { MessagesProvider } from '@/components/messages-provider';
import { Providers } from '@/components/providers';
import { SiteFrame } from '@/components/site-frame';
import { APP_NAME } from '@/constants/app';
import { env } from '@/lib/env';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale, LOCALES } from '@/lib/i18n/locales';

export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

// A locale that is not in `LOCALES` is a 404, not a page rendered on demand.
export const dynamicParams = false;

export const metadata: Metadata = {
  metadataBase: new URL(env.SITE_URL),
  title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
};

export default async function LocaleLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = await getDictionary(locale);
  return (
    <html lang={locale}>
      <body>
        <Providers labels={dictionary.ui}>
          <MessagesProvider messages={{ locale, status: dictionary.status }}>
            <SiteFrame locale={locale} text={dictionary.frame}>
              {children}
            </SiteFrame>
          </MessagesProvider>
        </Providers>
      </body>
    </html>
  );
}
