import 'server-only';
import { and, count, desc, eq, gt, isNotNull, sql } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { AWARDS_CACHE_TAG, PANEL_REPORTS_SHOWN, TOP_WINNERS_SHOWN } from '@/constants/awards';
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

/** A winner is its number, or its name when it has none (a foreign company); null for a private person. */
const WINNER = sql<string>`coalesce(${awards.winnerCompanyId}, ${awards.winnerName})`;

/**
 * A row's lot: the first two parts of its id (`<notice>:<lot>:<contract>:<winner>:<party index>`).
 * A lot won by a group has a row for each party; the buyer's counts take it once.
 */
const LOT = sql`(split_part(${awards.id}, ':', 1) || ':' || split_part(${awards.id}, ':', 2))`;

/**
 * One buyer: how many rows the list holds for the number, how many distinct
 * winners (`WINNER`; a private person is not counted), and, of its
 * competitions that are not a framework (`COUNTED_COMPETITION`), how many
 * state a number of tenders and how many of those state one (`ONE_TENDER`, the
 * row's mark). That is the Procurement Monitoring Bureau's own definition:
 * direct awards, voluntary notices, frameworks and rows whose notice states no
 * procedure type are left out, so the share and the mark leave out the same
 * rows. The two counts are of distinct lots (`LOT`), not rows: a lot won by a
 * group of three is one competition. The row's mark and the list's filters
 * stay per row. Then who won from it most often: rows again, so each number is
 * what the list of the two holds, and only winners with more than one.
 */
export const loadBuyerPanel = async ({
  db,
  authorityId,
}: {
  db: Database;
  authorityId: string;
}): Promise<BuyerFacts> => {
  const mine = and(LISTED, eq(awards.authorityId, authorityId));
  const [counted, topWinners] = await db.batch([
    db
      .select({
        contracts: count(),
        winners: sql<number>`count(distinct ${WINNER})`.mapWith(Number),
        name: latest({ column: awards.authorityName }),
        withOffers:
          sql<number>`count(distinct ${LOT}) filter (where ${COUNTED_COMPETITION} and ${awards.offers} is not null)`.mapWith(
            Number
          ),
        singleOffer: sql<number>`count(distinct ${LOT}) filter (where ${ONE_TENDER})`.mapWith(
          Number
        ),
      })
      .from(awards)
      .where(mine),
    db
      .select({
        companyId: awards.winnerCompanyId,
        name: latest({ column: awards.winnerName }),
        contracts: count(),
      })
      .from(awards)
      .where(and(mine, isNotNull(WINNER)))
      .groupBy(awards.winnerCompanyId, WINNER)
      .having(gt(count(), 1))
      .orderBy(desc(count()), WINNER)
      .limit(TOP_WINNERS_SHOWN),
  ]);
  return { authorityId, ...(counted[0] ?? NO_BUYER), topWinners };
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

/** What the page says about the company and the buyer its address asks for; null for one it does not. */
export const getEntityPanels = async ({
  winnerId,
  authorityId,
}: {
  winnerId: string | undefined;
  authorityId: string | undefined;
}): Promise<{ winner: WinnerFacts | null; buyer: BuyerFacts | null }> => {
  const [winner, buyer] = await Promise.all([
    winnerId === undefined ? null : getWinnerPanel({ winnerId }),
    authorityId === undefined ? null : getBuyerPanel({ authorityId }),
  ]);
  return { winner, buyer };
};
