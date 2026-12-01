import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AwardsView } from '@/components/page-content/awards/awards-view';
import { parseAwardsQuery } from '@/lib/awards-query';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';
import { listAwards } from '@/services/awards';
import { lastImportedDay } from '@/services/import-status';
import { todayInRiga } from '@/utils/data-freshness';

export const generateMetadata = async ({ params }: PageProps<'/[locale]'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { awards } = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: '',
    title: awards.metaTitle,
    description: awards.description,
  });
};

// Declared, not only implied by reading `searchParams`: a later `generateStaticParams` must not make the build ask the database.
export const dynamic = 'force-dynamic';

// Reading `searchParams` makes the page dynamic, which it must stay: a
// prerendered page would ask the database at build time.
export default async function HomePage({ params, searchParams }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ awards, frame }, raw] = await Promise.all([getDictionary(locale), searchParams]);
  const query = parseAwardsQuery(raw);
  const [result, importedDay] = await Promise.all([listAwards({ query }), lastImportedDay()]);
  return (
    <AwardsView
      locale={locale}
      text={awards}
      externalLabel={frame.externalLabel}
      query={query}
      result={result}
      importedDay={importedDay}
      today={todayInRiga({ now: new Date() })}
    />
  );
}
