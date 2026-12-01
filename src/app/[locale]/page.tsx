import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Page } from '@nativefirst/ui';
import { GreetingSection } from '@/components/page-content/home/greeting-section';
import { StarterSections } from '@/components/page-content/home/starter-sections';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';

export const generateMetadata = async ({ params }: PageProps<'/[locale]'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { home } = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: '',
    title: home.metaTitle,
    description: home.description,
  });
};

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { home } = await getDictionary(locale);
  return (
    <Page title={home.title} description={home.description}>
      <StarterSections sections={home.sections} />
      <GreetingSection text={home.form} />
    </Page>
  );
}
