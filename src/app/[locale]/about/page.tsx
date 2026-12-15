import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AboutView } from '@/components/page-content/about/about-view';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';

export const generateMetadata = async ({
  params,
}: PageProps<'/[locale]/about'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { about } = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: '/about',
    title: about.metaTitle,
    description: about.description,
  });
};

// A static page: the text is the dictionary's and nothing is read from the request but the locale.
export default async function AboutPage({ params }: PageProps<'/[locale]/about'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { about, awards, frame } = await getDictionary(locale);
  return (
    <AboutView
      text={about}
      table={awards.table}
      locale={locale}
      externalLabel={frame.externalLabel}
    />
  );
}
