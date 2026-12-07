import 'server-only';
import { and, count, desc, eq, sql } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { AWARDS_CACHE_TAG, PANEL_REPORTS_SHOWN } from '@/constants/awards';
import { getDb, type Database } from '@/lib/db';
import { companies, companyReports, awards } from '@/lib/schema';
import { COUNTED_COMPETITION, LISTED, ONE_TENDER } from '@/services/awards';
import type { BuyerFacts, WinnerFacts } from '@/types/award';

/*
 * What the page shows above the list when it is asked for one winner or one
 * buyer. Both count the rows the list holds (`LISTED`, the same condition),
 * never add prices up: the list has no sum anywhere, and the README says why.
 * Neither is a verdict: they are counts and the register's own figures.
 */

/** The text of a column in the newest row (by decision day, then id) that has one. */
const latest = ({ column }: { column: typeof awards.winnerName | typeof awards.authorityName }) =>
  sql<
    string | null
  >`(array_agg(${column} order by ${awards.decided} desc nulls last, ${awards.id} desc) filter (where ${column} is not null))[1]`;

/**
 * One winner: how many rows the list holds for the number, from how many
 * buyers with a number, the name its newest award states, what the register's
 * file says (registration, removal), and its newest five annual reports.
 */
export const loadWinnerPanel = async ({
  db,
  winnerId,
}: {
  db: Database;
  winnerId: string;
}): Promise<WinnerFacts> => {
  const [counted, registered, reports] = await db.batch([
    db
      .select({
        contracts: count(),
        buyers: sql<number>`count(distinct ${awards.authorityId})`.mapWith(Number),
        name: latest({ column: awards.winnerName }),
      })
      .from(awards)
      .where(and(LISTED, eq(awards.winnerCompanyId, winnerId))),
    db
      .select({ registered: companies.registered, terminated: companies.terminated })
      .from(companies)
      .where(eq(companies.companyId, winnerId)),
    db
      .select({
        periodStart: companyReports.periodStart,
        periodEnd: companyReports.periodEnd,
        turnover: companyReports.turnover,
        profit: companyReports.profit,
        equity: companyReports.equity,
        employees: companyReports.employees,
      })
      .from(companyReports)
      .where(eq(companyReports.companyId, winnerId))
      .orderBy(desc(companyReports.periodEnd))
      .limit(PANEL_REPORTS_SHOWN),
  ]);
  // An aggregate with no group always answers one row; a company never looked up has no row of its own.
  const found = counted[0] ?? { contracts: 0, buyers: 0, name: null };
  const company = registered[0] ?? { registered: null, terminated: null };
  return { companyId: winnerId, ...found, ...company, reports };
};

const NO_BUYER = { name: null, contracts: 0, winners: 0, withOffers: 0, singleOffer: 0 };

/**
 * A row's lot: the first two parts of its id (`<notice>:<lot>:<contract>:<winner>:<party index>`).
 * A lot won by a group has a row for each party; the buyer's counts take it once.
 */
const LOT = sql`(split_part(${awards.id}, ':', 1) || ':' || split_part(${awards.id}, ':', 2))`;

/**
 * One buyer: how many rows the list holds for the number, how many distinct
 * winners (a winner is its number, or its name when it has none, as a foreign
 * company has; a private person has neither and is not counted), and, of its
 * competitions that are not a framework (`COUNTED_COMPETITION`), how many
 * state a number of tenders and how many of those state one (`ONE_TENDER`, the
 * row's mark). That is the Procurement Monitoring Bureau's own definition:
 * direct awards, voluntary notices, frameworks and rows whose notice states no
 * procedure type are left out, so the share and the mark leave out the same
 * rows. The two counts are of distinct lots (`LOT`), not rows: a lot won by a
 * group of three is one competition. The row's mark and the list's filters
 * stay per row.
 */
export const loadBuyerPanel = async ({
  db,
  authorityId,
}: {
  db: Database;
  authorityId: string;
}): Promise<BuyerFacts> => {
  const [found] = await db
    .select({
      contracts: count(),
      winners:
        sql<number>`count(distinct coalesce(${awards.winnerCompanyId}, ${awards.winnerName}))`.mapWith(
          Number
        ),
      name: latest({ column: awards.authorityName }),
      withOffers:
        sql<number>`count(distinct ${LOT}) filter (where ${COUNTED_COMPETITION} and ${awards.offers} is not null)`.mapWith(
          Number
        ),
      singleOffer: sql<number>`count(distinct ${LOT}) filter (where ${ONE_TENDER})`.mapWith(Number),
    })
    .from(awards)
    .where(and(LISTED, eq(awards.authorityId, authorityId)));
  return { authorityId, ...(found ?? NO_BUYER) };
};

/**
 * `loadWinnerPanel`, cached as the list is: the same life and the same tag, so
 * the daily import expires both. The seam for the browser checks is the one
 * `listAwards` has (see there): a literal, so no other build holds the fixture.
 */
export const getWinnerPanel = async ({ winnerId }: { winnerId: string }): Promise<WinnerFacts> => {
  'use cache';
  cacheLife('minutes');
  cacheTag(AWARDS_CACHE_TAG);
  if (process.env.AWARDS_SOURCE === 'e2e-fixtures') {
    const { fixtureWinnerPanel } = await import('@/services/awards-fixture');
    return fixtureWinnerPanel({ winnerId });
  }
  return loadWinnerPanel({ db: getDb(), winnerId });
};

/** `loadBuyerPanel`, cached the same way. */
export const getBuyerPanel = async ({
  authorityId,
}: {
  authorityId: string;
}): Promise<BuyerFacts> => {
  'use cache';
  cacheLife('minutes');
  cacheTag(AWARDS_CACHE_TAG);
  if (process.env.AWARDS_SOURCE === 'e2e-fixtures') {
    const { fixtureBuyerPanel } = await import('@/services/awards-fixture');
    return fixtureBuyerPanel({ authorityId });
  }
  return loadBuyerPanel({ db: getDb(), authorityId });
};
