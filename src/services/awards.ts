import 'server-only';
import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  lt,
  lte,
  sql,
  type AnyColumn,
  type SQL,
} from 'drizzle-orm';
import { QueryBuilder } from 'drizzle-orm/pg-core';
import { cacheLife, cacheTag } from 'next/cache';
import {
  AWARDS_CACHE_TAG,
  AWARDS_PAGE_SIZE,
  REPORT_MAX_AGE_MONTHS,
  SHARE_FACTORS,
} from '@/constants/awards';
import { getDb, type Database } from '@/lib/db';
import { awards, companies, companyReports } from '@/lib/schema';
import type { AgeLimit, AwardSort, AwardsPage, AwardsQuery, ShareLimit } from '@/types/award';
import { escapeLike } from '@/utils/escape-like';
import { toSearchText } from '@/utils/search-text';

/** The same condition as the indexes' `WHERE`, so the planner can use them. */
export const LISTED = sql`${awards.current} and not ${awards.cancelled}`;

const AGE_INTERVALS: Record<AgeLimit, string> = {
  '6m': '6 months',
  '1y': '1 year',
  '2y': '2 years',
};

/*
 * The winner's turnover beside the price: one definition, used by the row, the
 * filter and the sort.
 *
 * The report of a row is the winner's row in `company_reports` with the latest
 * `period_end` before the row's `decided` day (none when `decided` is null or
 * no such report exists). It is joined sideways (`left join lateral`), one
 * lookup per row on the table's key (`company_id`, `period_end`).
 *
 * A row is comparable when it has a price, `parties = 1` (a group's price is
 * the whole group's), is not a framework agreement (it has no price of its
 * own), has a report with a turnover of 0 or more (a negative one is shown, never compared), and that report ended no more than
 * `REPORT_MAX_AGE_MONTHS` months before `decided`. Only a comparable row is
 * marked, matched by the `share` filter, or ordered by the `share` sort.
 *
 * What the page and the count do: the page query always joins the report (it
 * shows it, and the join runs for the 25 rows kept, or as many as the sort
 * needs). The count query joins reports only when the `share` filter is set.
 */
const report = new QueryBuilder()
  .select({
    periodStart: companyReports.periodStart,
    periodEnd: companyReports.periodEnd,
    turnover: companyReports.turnover,
    employees: companyReports.employees,
  })
  .from(companyReports)
  .where(
    and(
      eq(companyReports.companyId, awards.winnerCompanyId),
      lt(companyReports.periodEnd, awards.decided)
    )
  )
  .orderBy(desc(companyReports.periodEnd))
  .limit(1)
  .as('report');

const COMPARABLE = sql`(${awards.price} is not null and ${awards.parties} = 1 and not ${awards.framework} and ${report.turnover} >= 0 and ${report.periodEnd} >= ${awards.decided} - make_interval(months => ${REPORT_MAX_AGE_MONTHS}))`;

/** Price divided by turnover; a turnover of 0 counts as the largest share. Only for comparable rows. */
const SHARE = sql`case when ${COMPARABLE} then (case when ${report.turnover} = 0 then 1e30 else ${awards.price} / ${report.turnover} end) end`;

const SORT_COLUMNS: Record<AwardSort, AnyColumn | SQL> = {
  turnover: report.turnover,
  share: SHARE,
  decided: awards.decided,
  price: awards.price,
  offers: awards.offers,
  winner: awards.winnerName,
  authority: awards.authorityName,
  registered: companies.registered,
};

/** The typed text, normalized as the `_search` column was, found anywhere in it. */
const contains = ({ column, text }: { column: AnyColumn; text: string }): SQL | undefined => {
  const searched = toSearchText({ text });
  return searched === '' ? undefined : ilike(column, `%${escapeLike({ text: searched })}%`);
};

// A comparison with NULL is never true, so a range leaves out the rows with no value.
const atLeast = ({ column, value }: { column: AnyColumn; value: number | string | undefined }) =>
  value === undefined ? undefined : gte(column, value);

const atMost = ({ column, value }: { column: AnyColumn; value: number | string | undefined }) =>
  value === undefined ? undefined : lte(column, value);

const isBuyerKind = (buyerKind: AwardsQuery['buyerKind']): SQL | undefined =>
  buyerKind === undefined ? undefined : eq(awards.buyerKind, buyerKind);

/** Registered less than the limit before the decision day; unknown dates leave the row out. */
const youngerThan = (age: AgeLimit | undefined): SQL | undefined =>
  age === undefined
    ? undefined
    : sql`${companies.registered} > ${awards.decided} - ${AGE_INTERVALS[age]}::interval`;

/** Comparable, with a price above 0, and the price at least the limit's part of the turnover (multiplied, never divided). */
const atLeastShare = (share: ShareLimit | undefined): SQL | undefined =>
  share === undefined
    ? undefined
    : sql`(${COMPARABLE} and ${awards.price} > 0 and ${awards.price} * ${SHARE_FACTORS[share].price} >= ${report.turnover} * ${SHARE_FACTORS[share].turnover})`;

/** One winner's or one buyer's contracts, by exact id (an unset filter leaves every row in). */
const exactly = ({ column, id }: { column: AnyColumn; id: string | undefined }): SQL | undefined =>
  id === undefined ? undefined : eq(column, id);

/** The rows a query asks for: only current, not cancelled awards, then each filter set. */
export const awardsFilter = (query: AwardsQuery): SQL | undefined =>
  and(
    LISTED,
    contains({ column: awards.authoritySearch, text: query.authority }),
    contains({ column: awards.winnerSearch, text: query.winner }),
    atLeast({ column: awards.price, value: query.priceMin }),
    atMost({ column: awards.price, value: query.priceMax }),
    atLeast({ column: awards.offers, value: query.offersMin }),
    atMost({ column: awards.offers, value: query.offersMax }),
    atLeast({ column: awards.decided, value: query.from }),
    atMost({ column: awards.decided, value: query.to }),
    isBuyerKind(query.buyerKind),
    youngerThan(query.age),
    atLeastShare(query.share),
    exactly({ column: awards.winnerCompanyId, id: query.winnerId }),
    exactly({ column: awards.authorityId, id: query.authorityId })
  );

/** The sort column, then `id` to break ties; a row with no value comes last either way. */
export const awardsOrder = ({
  sort,
  direction,
}: Pick<AwardsQuery, 'sort' | 'direction'>): SQL[] => {
  const way = direction === 'asc' ? sql`asc` : sql`desc`;
  return [sql`${SORT_COLUMNS[sort]} ${way} nulls last`, sql`${awards.id} ${way} nulls last`];
};

const ROW = {
  id: awards.id,
  winnerName: awards.winnerName,
  winnerCompanyId: awards.winnerCompanyId,
  winnerKind: awards.winnerKind,
  registered: companies.registered,
  // date - date is a whole number of days in Postgres; null when either is
  // unknown (drizzle passes a null by without calling the mapper).
  ageDays: sql`${awards.decided} - ${companies.registered}`.mapWith(
    (days: number | string): number | null => Number(days)
  ),
  authorityName: awards.authorityName,
  authorityId: awards.authorityId,
  buyerKind: awards.buyerKind,
  price: awards.price,
  framework: awards.framework,
  offers: awards.offers,
  decided: awards.decided,
  eisUrl: awards.eisUrl,
  parties: awards.parties,
  reportPeriodStart: report.periodStart,
  reportPeriodEnd: report.periodEnd,
  turnover: report.turnover,
  employees: report.employees,
  // No report makes the test unknown (null), which is not comparable.
  comparable: sql<boolean>`coalesce(${COMPARABLE}, false)`.mapWith(Boolean),
};

const joinCompanies = eq(companies.companyId, awards.winnerCompanyId);
const joinReport = sql`true`;

/** One page of rows, `page` counted from 1. */
export const selectAwardsPage = ({
  db,
  query,
  page,
}: {
  db: Database;
  query: AwardsQuery;
  page: number;
}) =>
  db
    .select(ROW)
    .from(awards)
    .leftJoin(companies, joinCompanies)
    .leftJoinLateral(report, joinReport)
    .where(awardsFilter(query))
    .orderBy(...awardsOrder(query))
    .limit(AWARDS_PAGE_SIZE)
    .offset((page - 1) * AWARDS_PAGE_SIZE);

/** How many rows the query finds in all. */
export const countAwards = ({ db, query }: { db: Database; query: AwardsQuery }) => {
  const counting = db
    .select({ total: count() })
    .from(awards)
    .leftJoin(companies, joinCompanies)
    .$dynamic();
  // The reports are looked up only when the filter needs them.
  return (
    query.share === undefined ? counting : counting.leftJoinLateral(report, joinReport)
  ).where(awardsFilter(query));
};

const pageCountOf = (total: number): number => Math.max(1, Math.ceil(total / AWARDS_PAGE_SIZE));

/**
 * The page of awards a query asks for; a page past the end gives the last one.
 * The count and the page go in one request (one `batch`, one transaction), and
 * only a page past the end costs a second.
 */
export const listAwards = async ({ query }: { query: AwardsQuery }): Promise<AwardsPage> => {
  // (A literal, not a constant from another file, so the bundler can fold it.)
  // The seam for the browser checks, which run with no database. `next.config.ts`
  // writes the variable's value into the build (an empty string unless the build
  // was started for the checks), so in any other build this condition is the
  // constant `false`, the branch is dropped, and the made-up rows are not in the
  // bundle. A request cannot reach it: nothing here reads the request.
  if (process.env.AWARDS_SOURCE === 'e2e-fixtures') {
    const { listFixtureAwards } = await import('@/services/awards-fixture');
    return listFixtureAwards({ query });
  }
  const db = getDb();
  const [counted, rows] = await db.batch([
    countAwards({ db, query }),
    selectAwardsPage({ db, query, page: query.page }),
  ]);
  const total = counted[0]?.total ?? 0;
  const pageCount = pageCountOf(total);
  const shown = { total, pageCount, pageSize: AWARDS_PAGE_SIZE };
  if (query.page <= pageCount) return { ...shown, rows, page: query.page };
  const [lastRows] = await db.batch([selectAwardsPage({ db, query, page: pageCount })]);
  return { ...shown, rows: lastRows, page: pageCount };
};

/**
 * `listAwards`, cached: what a page calls. Cache Components wants a read that is
 * not a runtime API to be cached or behind `Suspense`. The query comes in as an
 * argument (plain values), so each distinct query is its own entry and a repeated
 * visit with the same filters does not ask the database. `cacheTag('awards')` is
 * what the daily import expires once it has written (`revalidateTag('awards',
 * 'max')` in `src/app/api/import/route.ts`: the first visit after it is still served
 * the old entry while a new one is made). Between imports a visitor can see rows
 * up to the `minutes` profile old. Entries live in one server instance and one
 * deployment: they are not a store.
 */
export const getAwardsPage = async ({ query }: { query: AwardsQuery }): Promise<AwardsPage> => {
  'use cache';
  cacheLife('minutes');
  cacheTag(AWARDS_CACHE_TAG);
  return listAwards({ query });
};
