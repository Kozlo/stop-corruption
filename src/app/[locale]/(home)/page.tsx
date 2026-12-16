import { Suspense } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { HomeFigures, HomeView } from '@/components/page-content/home/home-view';
import { parseAwardsQuery } from '@/lib/awards-query';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';
import { getViewCounts } from '@/services/award-views';
import { getAwardsPage } from '@/services/awards';
import { getLastImportedDay } from '@/services/import-status';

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

/**
 * The figures as the database has them, read at request time (`connection()`), so the build never
 * asks the database. Each read is cached as the list is: the total is the unfiltered list's own
 * entry (the first page of the list), the two counts are those of the views on "Where to look".
 */
const countedFigures = async ({
  locale,
  text,
}: {
  locale: Locale;
  text: Dictionary['home']['figures'];
}) => {
  await connection();
  // The figures are an extra: when the database cannot answer, the page stays and they are left
  // out, rather than the error page taking the place of the whole landing page.
  const read = await Promise.all([
    getAwardsPage({ query: parseAwardsQuery({}) }),
    getViewCounts(),
    getLastImportedDay(),
  ]).catch(() => null);
  if (read === null) return null;
  const [page, counts, importedDay] = read;
  return (
    <HomeFigures
      text={text}
      locale={locale}
      values={{ contracts: page.total, single: counts.single, limit: counts.limit, importedDay }}
    />
  );
};

// Cache Components: every word of the page is the prerendered shell; only the figures under the
// hero stream in behind their boundary, with placeholders of their size until then.
export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { home, awards, about } = await getDictionary(locale);
  return (
    <HomeView
      locale={locale}
      text={home}
      table={awards.table}
      steps={about.steps}
      figures={
        <Suspense fallback={<HomeFigures text={home.figures} locale={locale} values={null} />}>
          {countedFigures({ locale, text: home.figures })}
        </Suspense>
      }
    />
  );
}
