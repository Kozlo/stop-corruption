import { Suspense } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { HomeFigures, HomeView } from '@/components/page-content/home/home-view';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';
import { getViewCounts } from '@/services/award-views';
import { getAwardsTotal } from '@/services/awards';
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
 * asks the database. Each read is kept for hours in the shared cache (`FIGURES_CACHE_LIFE`), so
 * that a visit here seldom wakes the database. The two counts are those of the views on "Red flags".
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
  const read = await Promise.all([getAwardsTotal(), getViewCounts(), getLastImportedDay()]).catch(
    () => null
  );
  if (read === null) return null;
  const [contracts, counts, importedDay] = read;
  return (
    <HomeFigures
      text={text}
      locale={locale}
      values={{ contracts, single: counts.single, limit: counts.limit, importedDay }}
    />
  );
};

// Cache Components: every word of the page is the prerendered shell; only the figures under the
// hero stream in behind their boundary, with placeholders of their size until then.
export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { home, awards, frame } = await getDictionary(locale);
  return (
    <HomeView
      locale={locale}
      text={home}
      table={awards.table}
      nav={frame}
      figures={
        <Suspense fallback={<HomeFigures text={home.figures} locale={locale} values={null} />}>
          {countedFigures({ locale, text: home.figures })}
        </Suspense>
      }
    />
  );
}
