import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { AwardsPanel } from '@/components/page-content/awards/awards-panel';
import { AwardsView } from '@/components/page-content/awards/awards-view';
import { parseAwardsQuery } from '@/lib/awards-query';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';
import { getAwardsPage } from '@/services/awards';
import { getBuyerPanel, getWinnerPanel } from '@/services/awards-panels';
import { getLastImportedDay } from '@/services/import-status';
import { todayInRiga } from '@/utils/data-freshness';
import { entityHeading } from '@/utils/entity-heading';
import type { AwardsQuery } from '@/types/award';
import { LIST_PATH } from '@/constants/app';

const panelsOf = async ({ query }: { query: AwardsQuery }) => {
  const [winner, buyer] = await Promise.all([
    query.winnerId === undefined ? null : getWinnerPanel({ winnerId: query.winnerId }),
    query.authorityId === undefined ? null : getBuyerPanel({ authorityId: query.authorityId }),
  ]);
  return { winner, buyer };
};

// The metadata is the list's own for every address, and reads no `searchParams`: reading them
// here takes the title and the description out of the prerendered shell. The address of one
// winner or one buyer has the list's canonical address, and `robots.txt` keeps crawlers off it.
export const generateMetadata = async ({
  params,
}: PageProps<'/[locale]/contracts'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { awards } = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: LIST_PATH,
    title: awards.metaTitle,
    description: awards.description,
  });
};

// Cache Components: the shell of this page (the layout and the skeleton of
// `loading.tsx`, which is the `Suspense` boundary) is prerendered at build time.
// `searchParams` is read below that boundary, so the list is made per request, from
// `getAwardsPage` (cached per query), and the build never asks the database.
export default async function ContractsPage({
  params,
  searchParams,
}: PageProps<'/[locale]/contracts'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ awards, frame, views, download }, raw] = await Promise.all([
    getDictionary(locale),
    searchParams,
  ]);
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
      views={views}
      download={download}
      externalLabel={frame.externalLabel}
      query={query}
      result={result}
      importedDay={importedDay}
      today={today}
      entity={entityHeading({ ...panels, text: awards.entity })}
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
