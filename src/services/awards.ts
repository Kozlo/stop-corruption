import 'server-only';
import {
  and,
  count,
  desc,
  eq,
  gte,
  ilike,
  like,
  lt,
  lte,
  or,
  sql,
  type AnyColumn,
  type SQL,
} from 'drizzle-orm';
import { QueryBuilder } from 'drizzle-orm/pg-core';
import { cacheLife, cacheTag } from 'next/cache';
import {
  AWARDS_CACHE_TAG,
  AT_LIMIT_PERCENT,
  AWARDS_PAGE_SIZE,
  DAYS_PER_YEAR,
  DIRECT_PROCEDURE_TYPE,
  FIGURES_CACHE_LIFE,
  NO_LOT_FRAMEWORK,
  REPEAT_MIN_PROCEDURES,
  REPORT_MAX_AGE_MONTHS,
  SHARE_FACTORS,
  SMALL_PROCUREMENT_BASIS,
  SMALL_PROCUREMENT_LIMITS,
  SPLIT_MIN_PROCEDURES,
  VOLUNTARY_NOTICE_SUFFIX,
  YEAR_TERM_MAX_DAYS,
} from '@/constants/awards';
import { parseAwardsQuery } from '@/lib/awards-query';
import { getDb, type Database } from '@/lib/db';
import { awards, companies, companyReports } from '@/lib/schema';
import type {
  AgeLimit,
  AwardSort,
  AwardsPage,
  AwardsQuery,
  CpvGroup,
  ProcedureKind,
  ShareLimit,
} from '@/types/award';
import { escapeLike } from '@/utils/escape-like';
import { toNameSearch } from '@/utils/name-search';
import { searchedQuery } from '@/utils/searched-query';
import { titleWords } from '@/utils/title-words';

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
 * A row is comparable when it has a price above 0, `parties = 1` (a group's price is
 * the whole group's), is not a framework agreement (it has no price of its
 * own), has a report with a turnover of 0 or more (a negative one is shown, never compared), and that report ended no more than
 * `REPORT_MAX_AGE_MONTHS` months before `decided`. Only a comparable row is
 * marked, matched by the `share` filter, or ordered by the `share` sort.
 *
 * What is set against the turnover is one year's part of the price
 * (`YEAR_PRICE`): the price itself when the contract's term (`TERM_DAYS`, the
 * end less the start, or else less the conclusion) is not stated or is at most
 * 380 days (`YEAR_TERM_MAX_DAYS`), else `price * 365.25 / term`. The badge, the filter and the sort
 * use it; whether a row is comparable does not depend on the term. The filter
 * multiplies both sides and never divides. `contract-term.ts` in `src/utils`
 * is the same rule in TypeScript, for the row's badge and the browser checks.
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

const COMPARABLE = sql`(${awards.price} > 0 and ${awards.parties} = 1 and not ${awards.framework} and ${report.turnover} >= 0 and ${report.periodEnd} >= ${awards.decided} - make_interval(months => ${REPORT_MAX_AGE_MONTHS}))`;

/** `date - date` is a whole number of days; null when the end, or both the start and the conclusion, are unknown. */
export const TERM_DAYS = sql`(${awards.contractEnd} - coalesce(${awards.contractStart}, ${awards.concluded}))`;

/** A term above this is long: the comparison takes one year's part. A null term is not long. */
const LONG_TERM = sql`${TERM_DAYS} > ${YEAR_TERM_MAX_DAYS}`;

/** One year's part of the price (numeric, never rounded): the whole price unless the term is long. */
export const YEAR_PRICE = sql`(case when ${LONG_TERM} then ${awards.price} * ${DAYS_PER_YEAR} / ${TERM_DAYS} else ${awards.price} end)`;

/** One year's part of the price divided by turnover; a turnover of 0 counts as the largest share. Only for comparable rows. */
const SHARE = sql`case when ${COMPARABLE} then (case when ${report.turnover} = 0 then 1e30 else ${YEAR_PRICE} / ${report.turnover} end) end`;

/*
 * The kind of procedure and the mark "one tender in a competition", the
 * Procurement Monitoring Bureau's own definition of its single-tender
 * indicator: voluntary notices, direct awards and framework agreements are
 * left out (a lot with no result has no row). `procedure-kind.ts` in
 * `src/utils` is the same rule in TypeScript. A row imported before the
 * procedure type was kept has null there: `unstated`, never marked.
 *
 * Direct: a procedure without a call for competition, a voluntary notice, or a
 * notice that states a reason for awarding without a call (`direct_reason`),
 * whatever its procedure type says: some notices state `open` and a reason.
 */
const DIRECT = sql`(${awards.procedureType} = ${DIRECT_PROCEDURE_TYPE} or ${awards.noticeType} like ${`%${VOLUNTARY_NOTICE_SUFFIX}`} or ${awards.directReason} is not null)`;

/** 'competition' | 'direct' | 'unstated', as `procedureKind` in `src/utils/procedure-kind.ts`. */
export const PROCEDURE_KIND = sql<ProcedureKind>`(case when ${DIRECT} then 'direct' when ${awards.procedureType} is not null then 'competition' else 'unstated' end)`;

/** A competition that is not a framework: the rows a buyer's single-tender share is counted over. */
export const COUNTED_COMPETITION = sql`(${awards.procedureType} is not null and not ${DIRECT} and not ${awards.framework} and coalesce(${awards.lotFramework}, ${NO_LOT_FRAMEWORK}) = ${NO_LOT_FRAMEWORK})`;

/** The mark: a counted competition with exactly one tender. Null (not true) when a fact is unknown. */
export const ONE_TENDER = sql`(${awards.offers} = 1 and ${COUNTED_COMPETITION})`;

/*
 * The mark "at the limit": a small procurement (legal basis `law-9`, Public
 * Procurement Law section 9) whose price is at least 95% of the limit below
 * which that procedure is allowed, 170,000 for works and 42,000 for goods and
 * services. Multiplied on both sides, never divided. A row with no price, no
 * stated nature or another legal basis is not marked (null, not true).
 * `small-limit.ts` in `src/utils` is the same rule in TypeScript.
 */
const SMALL_LIMIT = sql`(case when ${awards.nature} = 'works' then ${SMALL_PROCUREMENT_LIMITS.works}::integer when ${awards.nature} is not null then ${SMALL_PROCUREMENT_LIMITS.other}::integer end)`;

export const AT_LIMIT = sql`(${awards.legalBasis} = ${SMALL_PROCUREMENT_BASIS} and ${awards.price} * 100 >= ${SMALL_LIMIT} * ${AT_LIMIT_PERCENT})`;

/*
 * The filter "repeated single tenders": a row with the mark "one tender" whose
 * buyer and winner (both by number) met in at least three different
 * procedures with that mark, over every row the list holds. A procedure is its
 * procedure id, or the notice where none is stated, so the lots of one
 * procedure count once. Only counts, never prices.
 *
 * The inner `awards` is the subquery's own table: its columns bind there, and
 * the pair on the left is the outer row's.
 */
const REPEATED = sql`(${ONE_TENDER} and (${awards.authorityId}, ${awards.winnerCompanyId}) in (select ${awards.authorityId}, ${awards.winnerCompanyId} from ${awards} where ${LISTED} and ${ONE_TENDER} and ${awards.authorityId} is not null and ${awards.winnerCompanyId} is not null group by 1, 2 having count(distinct coalesce(${awards.procedureId}, ${awards.noticeId})) >= ${REPEAT_MIN_PROCEDURES}))`;

/*
 * The filter "small purchases that add up" (the owner's exception, of 16
 * December 2026, to the rule of never adding prices up; `docs/RESEARCH.md`).
 * Only the rows whose price is the contract's own are summed: a small
 * procurement (`law-9`) with a price, a stated nature and a decision day,
 * won by one company alone (no group, whose price would be the group's), not
 * a framework agreement (no price of its own), and with both numbers. A
 * procedure counts once, at its largest price, so the lots of one procedure
 * that repeat a price are not added twice: the sum is never more than what
 * was bought. A group is one buyer, one company, one calendar year and one
 * kind of limit (works, or goods and services); it is found when it has at
 * least two procedures and their sum reaches that limit. The filter keeps the
 * rows of such groups.
 */
const SMALL_KIND = sql`(case when ${awards.nature} = 'works' then 'works' else 'other' end)`;

const SPLIT_PART = sql`(${awards.legalBasis} = ${SMALL_PROCUREMENT_BASIS} and ${awards.price} is not null and ${awards.nature} is not null and ${awards.decided} is not null and ${awards.parties} = 1 and not ${awards.framework} and coalesce(${awards.lotFramework}, ${NO_LOT_FRAMEWORK}) = ${NO_LOT_FRAMEWORK} and ${awards.authorityId} is not null and ${awards.winnerCompanyId} is not null)`;

const SPLIT_KEY = sql`${awards.authorityId}, ${awards.winnerCompanyId}, ${SMALL_KIND}, extract(year from ${awards.decided})`;

const SPLIT = sql`(${SPLIT_PART} and (${SPLIT_KEY}) in (select authority_id, winner_company_id, kind, year from (select ${SPLIT_KEY}, coalesce(${awards.procedureId}, ${awards.noticeId}) as procedure, max(${awards.price}) as price from ${awards} where ${LISTED} and ${SPLIT_PART} group by 1, 2, 3, 4, 5) as procedures (authority_id, winner_company_id, kind, year, procedure, price) group by 1, 2, 3, 4 having count(*) >= ${SPLIT_MIN_PROCEDURES}::integer and sum(price) >= case when kind = 'works' then ${SMALL_PROCUREMENT_LIMITS.works}::integer else ${SMALL_PROCUREMENT_LIMITS.other}::integer end))`;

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

/** The typed text, as `toNameSearch` reads it, found anywhere in the `_search` column. */
const contains = ({ column, text }: { column: AnyColumn; text: string }): SQL | undefined => {
  const searched = toNameSearch({ text });
  return searched === '' ? undefined : ilike(column, `%${escapeLike({ text: searched })}%`);
};

/** The one search field of the home page: the text in the buyer's name or in the winner's. */
const namesEither = (text: string | undefined): SQL | undefined =>
  text === undefined
    ? undefined
    : or(
        contains({ column: awards.authoritySearch, text }),
        contains({ column: awards.winnerSearch, text })
      );

/** Every word typed (`titleWords`) is somewhere in the title, in any order: "road repair" finds "repair of a road". */
const titleHas = (text: string | undefined): SQL | undefined =>
  and(
    ...titleWords({ text: text ?? '' }).map((word) =>
      ilike(awards.titleSearch, `%${escapeLike({ text: word })}%`)
    )
  );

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

/**
 * Comparable, and one year's part of the price at least the limit's part of
 * the turnover, multiplied and never divided: for a long term both sides of
 * `price * 365.25 / term >= turnover` are multiplied by the term.
 */
const atLeastShare = (share: ShareLimit | undefined): SQL | undefined => {
  if (share === undefined) return undefined;
  const factors = SHARE_FACTORS[share];
  return sql`(${COMPARABLE} and case when ${LONG_TERM} then ${awards.price} * ${DAYS_PER_YEAR} * ${factors.price} >= ${report.turnover} * ${factors.turnover} * ${TERM_DAYS} else ${awards.price} * ${factors.price} >= ${report.turnover} * ${factors.turnover} end)`;
};

const isProcedureKind = (kind: ProcedureKind | undefined): SQL | undefined =>
  kind === undefined ? undefined : sql`${PROCEDURE_KIND} = ${kind}`;

/** What is bought in one main group: the code begins with its two digits. No code leaves the row out. */
const isCpvGroup = (group: CpvGroup | undefined): SQL | undefined =>
  group === undefined ? undefined : like(awards.cpv, `${group}%`);

const hasOneTender = (single: boolean | undefined): SQL | undefined =>
  single === true ? ONE_TENDER : undefined;

const isAtLimit = (limit: boolean | undefined): SQL | undefined =>
  limit === true ? AT_LIMIT : undefined;

const isRepeated = (repeat: boolean | undefined): SQL | undefined =>
  repeat === true ? REPEATED : undefined;

const isSplit = (split: boolean | undefined): SQL | undefined =>
  split === true ? SPLIT : undefined;

/** One winner's or one buyer's contracts, by exact id (an unset filter leaves every row in). */
const exactly = ({ column, id }: { column: AnyColumn; id: string | undefined }): SQL | undefined =>
  id === undefined ? undefined : eq(column, id);

/** The rows a query asks for: only current, not cancelled awards, then each filter set. */
export const awardsFilter = (query: AwardsQuery): SQL | undefined =>
  and(
    LISTED,
    namesEither(query.name),
    contains({ column: awards.authoritySearch, text: query.authority }),
    contains({ column: awards.winnerSearch, text: query.winner }),
    titleHas(query.title),
    atLeast({ column: awards.price, value: query.priceMin }),
    atMost({ column: awards.price, value: query.priceMax }),
    atLeast({ column: awards.offers, value: query.offersMin }),
    atMost({ column: awards.offers, value: query.offersMax }),
    atLeast({ column: awards.decided, value: query.from }),
    atMost({ column: awards.decided, value: query.to }),
    isBuyerKind(query.buyerKind),
    youngerThan(query.age),
    atLeastShare(query.share),
    isProcedureKind(query.procedure),
    isCpvGroup(query.cpv),
    hasOneTender(query.single),
    isAtLimit(query.limit),
    isRepeated(query.repeat),
    isSplit(query.split),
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
  title: awards.title,
  cpv: awards.cpv,
  procedureKind: PROCEDURE_KIND,
  // An unknown number of tenders makes the mark unknown (null): not marked.
  oneTender: sql<boolean>`coalesce(${ONE_TENDER}, false)`.mapWith(Boolean),
  atLimit: sql<boolean>`coalesce(${AT_LIMIT}, false)`.mapWith(Boolean),
  // (A new `sql`: `mapWith` sets the decoder on the object it is called on.)
  termDays: sql`${TERM_DAYS}`.mapWith((days: number | string): number | null => Number(days)),
};

const joinCompanies = eq(companies.companyId, awards.winnerCompanyId);
const joinReport = sql`true`;

/** At most `limit` rows of the query, in its order, after the first `offset`. */
export const selectAwards = ({
  db,
  query,
  limit,
  offset,
}: {
  db: Database;
  query: AwardsQuery;
  limit: number;
  offset: number;
}) =>
  db
    .select(ROW)
    .from(awards)
    .leftJoin(companies, joinCompanies)
    .leftJoinLateral(report, joinReport)
    .where(awardsFilter(query))
    .orderBy(...awardsOrder(query))
    .limit(limit)
    .offset(offset);

/** One page of rows, `page` counted from 1. */
export const selectAwardsPage = ({
  db,
  query,
  page,
}: {
  db: Database;
  query: AwardsQuery;
  page: number;
}) => selectAwards({ db, query, limit: AWARDS_PAGE_SIZE, offset: (page - 1) * AWARDS_PAGE_SIZE });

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

const cachedAwardsPage = async ({ query }: { query: AwardsQuery }): Promise<AwardsPage> => {
  'use cache';
  cacheLife('minutes');
  cacheTag(AWARDS_CACHE_TAG);
  return listAwards({ query });
};

/**
 * `listAwards`, cached: what a page calls. Cache Components wants a read that is
 * not a runtime API to be cached or behind `Suspense`. The query comes in as an
 * argument (plain values), its names as they are searched (`searchedQuery`), so each
 * distinct query is its own entry and a repeated visit with the same filters does not
 * ask the database. `cacheTag('awards')` is
 * what the daily import expires once it has written (`revalidateTag('awards',
 * 'max')` in `src/app/api/import/route.ts`: the first visit after it is still served
 * the old entry while a new one is made). Between imports a visitor can see rows
 * up to the `minutes` profile old. Entries live in one server instance and one
 * deployment: they are not a store.
 */
export const getAwardsPage = ({ query }: { query: AwardsQuery }): Promise<AwardsPage> =>
  cachedAwardsPage({ query: searchedQuery({ query }) });

/**
 * How many contracts there are in all, for the home page. Not `getAwardsPage`'s total: that
 * entry is the list's and lasts minutes, this one is kept for hours (see `getViewCounts`).
 */
export const getAwardsTotal = async (): Promise<number> => {
  'use cache: remote';
  cacheLife(FIGURES_CACHE_LIFE);
  cacheTag(AWARDS_CACHE_TAG);
  const query = parseAwardsQuery({});
  // The seam for the browser checks, as in `listAwards`: dropped from every other build.
  if (process.env.AWARDS_SOURCE === 'e2e-fixtures') return (await listAwards({ query })).total;
  const [counted] = await countAwards({ db: getDb(), query });
  return counted?.total ?? 0;
};
