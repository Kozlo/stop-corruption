import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { AwardsPanel } from '@/components/page-content/awards/awards-panel';
import { AwardsView } from '@/components/page-content/awards/awards-view';
import { parseAwardsQuery } from '@/lib/awards-query';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';
import { formatMessage } from '@/utils/format-message';
import { getAwardsPage } from '@/services/awards';
import { getBuyerPanel, getWinnerPanel } from '@/services/awards-panels';
import { getLastImportedDay } from '@/services/import-status';
import { todayInRiga } from '@/utils/data-freshness';
import type { AwardsQuery } from '@/types/award';

const panelsOf = async ({ query }: { query: AwardsQuery }) => {
  const [winner, buyer] = await Promise.all([
    query.winnerId === undefined ? null : getWinnerPanel({ winnerId: query.winnerId }),
    query.authorityId === undefined ? null : getBuyerPanel({ authorityId: query.authorityId }),
  ]);
  return { winner, buyer };
};

// The list of one winner or one buyer is a view of the list, not a page of its own: it names
// the company or the buyer, and asks search engines not to index it (the sitemap lists only
// the list itself). `searchParams` is read here as in the page, so the metadata streams in
// with the rest of the request-time content.
export const generateMetadata = async ({
  params,
  searchParams,
}: PageProps<'/[locale]'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ awards }, raw] = await Promise.all([getDictionary(locale), searchParams]);
  const query = parseAwardsQuery(raw);
  if (query.winnerId !== undefined || query.authorityId !== undefined) {
    const { winner, buyer } = await panelsOf({ query });
    const named = winner
      ? {
          name: winner.name ?? winner.companyId,
          id: winner.companyId,
          text: awards.panel.winner,
        }
      : buyer
        ? { name: buyer.name ?? buyer.authorityId, id: buyer.authorityId, text: awards.panel.buyer }
        : null;
    if (named !== null) {
      const values = { name: named.name, id: named.id };
      return {
        title: formatMessage({ template: named.text.metaTitle, values }),
        description: formatMessage({ template: named.text.metaDescription, values }),
        robots: { index: false, follow: true },
      };
    }
  }
  return buildPageMetadata({
    locale,
    path: '',
    title: awards.metaTitle,
    description: awards.description,
  });
};

// Cache Components: the shell of this page (the layout and the skeleton of
// `loading.tsx`, which is the `Suspense` boundary) is prerendered at build time.
// `searchParams` is read below that boundary, so the list is made per request, from
// `getAwardsPage` (cached per query), and the build never asks the database.
export default async function HomePage({ params, searchParams }: PageProps<'/[locale]'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ awards, frame }, raw] = await Promise.all([getDictionary(locale), searchParams]);
  const query = parseAwardsQuery(raw);
  const [result, importedDay, panels] = await Promise.all([
    getAwardsPage({ query }),
    getLastImportedDay(),
    panelsOf({ query }),
  ]);
  // Today is the one value here that is not the same for every visitor and every query: Next's
  // runtime prerender of this page (Partial Prefetching) has the address's parameters but no
  // clock, and `new Date()` before this call is reported as an error on every visit.
  await connection();
  const today = todayInRiga({ now: new Date() });
  return (
    <AwardsView
      locale={locale}
      text={awards}
      externalLabel={frame.externalLabel}
      query={query}
      result={result}
      importedDay={importedDay}
      today={today}
      panel={
        <AwardsPanel
          winner={panels.winner}
          buyer={panels.buyer}
          locale={locale}
          text={awards.panel}
          reportMonths={awards.table.reportMonths}
        />
      }
    />
  );
}
