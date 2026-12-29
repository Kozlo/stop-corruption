import 'server-only';
import {
  AWARDS_PAGE_SIZE,
  DAYS_PER_YEAR,
  PANEL_REPORTS_SHOWN,
  REPEAT_MIN_PROCEDURES,
  SHARE_FACTORS,
  SMALL_PROCUREMENT_LIMITS,
  SPLIT_MIN_PROCEDURES,
} from '@/constants/awards';
import { FIXTURE_LOT_FRAMEWORKS } from '@/services/awards-fixture-row';
import { FIXTURE_REPORTS, FIXTURE_ROWS, FIXTURE_TERMINATED } from '@/services/awards-fixture-rows';
import { FIXTURE_SMALL_PROCUREMENTS } from '@/services/awards-fixture-split';
import { topWinnersOf } from '@/services/awards-fixture-top';
import type {
  AgeLimit,
  AwardRow,
  AwardsPage,
  AwardsQuery,
  BuyerFacts,
  PanelReport,
  WinnerFacts,
} from '@/types/award';
import { isLongTerm, yearPart } from '@/utils/contract-term';
import { isCountedCompetition } from '@/utils/procedure-kind';
import { toNameSearch } from '@/utils/name-search';
import { toSearchText } from '@/utils/search-text';
import { titleWords } from '@/utils/title-words';

const AGE_DAYS: Record<AgeLimit, number> = { '6m': 183, '1y': 365, '2y': 730 };

const includes = ({ value, text }: { value: string | null; text: string }): boolean =>
  text === '' || (value !== null && toSearchText({ text: value }).includes(toNameSearch({ text })));

const within = ({
  value,
  min,
  max,
}: {
  value: number | string | null;
  min: number | string | undefined;
  max: number | string | undefined;
}): boolean => {
  if (min === undefined && max === undefined) return true;
  if (value === null) return false;
  return (min === undefined || value >= min) && (max === undefined || value <= max);
};

/**
 * The share filter, as `atLeastShare` in `awards.ts` has it: comparable, a
 * price above 0, and one year's part of the price against the turnover,
 * multiplied (for a long term, both sides by the term), never divided.
 */
const matchesShare = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean => {
  if (query.share === undefined) return true;
  const factors = SHARE_FACTORS[query.share];
  const { price, turnover, termDays } = row;
  if (!row.comparable || price === null || turnover === null || price <= 0) return false;
  return termDays !== null && isLongTerm({ termDays })
    ? price * DAYS_PER_YEAR * factors.price >= turnover * factors.turnover * termDays
    : price * factors.price >= turnover * factors.turnover;
};

const pairOf = (row: AwardRow): string => `${row.authorityId ?? ''}|${row.winnerCompanyId ?? ''}`;

/**
 * The pairs of a buyer and a winner, both by number, that met in at least three
 * procedures with the mark "one tender" (`REPEATED` in `awards.ts`; each made-up
 * row is its own procedure).
 */
const REPEATED_PAIRS = (() => {
  const counts = new Map<string, number>();
  for (const row of FIXTURE_ROWS) {
    if (!row.oneTender || row.authorityId === null || row.winnerCompanyId === null) continue;
    counts.set(pairOf(row), (counts.get(pairOf(row)) ?? 0) + 1);
  }
  return new Set(
    [...counts].filter(([, count]) => count >= REPEAT_MIN_PROCEDURES).map(([pair]) => pair)
  );
})();

/** A small procurement's group for "small purchases that add up": buyer, company, kind, year; null for a row not summed. */
const splitKeyOf = (row: AwardRow): string | null => {
  const kind = FIXTURE_SMALL_PROCUREMENTS[row.id];
  const summed =
    kind !== undefined &&
    row.price !== null &&
    row.decided !== null &&
    row.parties === 1 &&
    !row.framework &&
    row.authorityId !== null &&
    row.winnerCompanyId !== null;
  return summed ? `${pairOf(row)}|${kind}|${(row.decided ?? '').slice(0, 4)}` : null;
};

/**
 * The groups of `SPLIT` in `awards.ts`: at least two procedures (each made-up
 * row is its own) whose prices reach the limit of their kind.
 */
const SPLIT_GROUPS = (() => {
  const groups = new Map<string, { count: number; sum: number; limit: number }>();
  for (const row of FIXTURE_ROWS) {
    const key = splitKeyOf(row);
    if (key === null) continue;
    const kind = FIXTURE_SMALL_PROCUREMENTS[row.id] ?? 'other';
    const group = groups.get(key) ?? { count: 0, sum: 0, limit: SMALL_PROCUREMENT_LIMITS[kind] };
    groups.set(key, { ...group, count: group.count + 1, sum: group.sum + (row.price ?? 0) });
  }
  return new Set(
    [...groups]
      .filter(([, group]) => group.count >= SPLIT_MIN_PROCEDURES && group.sum >= group.limit)
      .map(([key]) => key)
  );
})();

const isSplitPart = (row: AwardRow): boolean => {
  const key = splitKeyOf(row);
  return key !== null && SPLIT_GROUPS.has(key);
};

/** The marks' filters: "at the limit", "repeated single tenders" and "small purchases that add up" (`isAtLimit`, `isRepeated` and `isSplit` in `awards.ts`). */
const matchesMarks = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  (query.limit !== true || row.atLimit) &&
  (query.repeat !== true || (row.oneTender && REPEATED_PAIRS.has(pairOf(row)))) &&
  (query.split !== true || isSplitPart(row));

/** The kind of buyer, the kind of procedure, what was bought and the mark (`isProcedureKind`, `isCpvGroup` and `hasOneTender` in `awards.ts`). */
const matchesKinds = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  (query.buyerKind === undefined || row.buyerKind === query.buyerKind) &&
  (query.procedure === undefined || row.procedureKind === query.procedure) &&
  (query.cpv === undefined || (row.cpv ?? '').startsWith(query.cpv)) &&
  (query.single !== true || row.oneTender) &&
  matchesMarks({ row, query });

/** The two exact filters: one winner, one buyer. */
const matchesIds = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  (query.winnerId === undefined || row.winnerCompanyId === query.winnerId) &&
  (query.authorityId === undefined || row.authorityId === query.authorityId);

const youngEnough = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  query.age === undefined || (row.ageDays !== null && row.ageDays < AGE_DAYS[query.age]);

/** Every word typed is in the title (`titleHas` in `awards.ts`). */
const matchesTitle = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  titleWords({ text: query.title ?? '' }).every((word) =>
    toSearchText({ text: row.title ?? '' }).includes(word)
  );

/** The words searched for: in either name (`namesEither` in `awards.ts`), in one of them, in the title. */
const matchesWords = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  includes({ value: row.authorityName, text: query.authority }) &&
  includes({ value: row.winnerName, text: query.winner }) &&
  matchesTitle({ row, query }) &&
  [row.authorityName, row.winnerName].some((value) => includes({ value, text: query.name ?? '' }));

const matches = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  matchesWords({ row, query }) &&
  within({ value: row.price, min: query.priceMin, max: query.priceMax }) &&
  within({ value: row.offers, min: query.offersMin, max: query.offersMax }) &&
  within({ value: row.decided, min: query.from, max: query.to }) &&
  matchesKinds({ row, query }) &&
  matchesShare({ row, query }) &&
  matchesIds({ row, query }) &&
  youngEnough({ row, query });

const SORT_VALUES: Record<AwardsQuery['sort'], (row: AwardRow) => number | string | null> = {
  decided: (row) => row.decided,
  price: (row) => row.price,
  offers: (row) => row.offers,
  winner: (row) => row.winnerName,
  authority: (row) => row.authorityName,
  registered: (row) => row.registered,
  turnover: (row) => row.turnover,
  // The same as `SHARE` in `awards.ts`: one year's part over the turnover, a turnover of 0 the largest share.
  share: (row) => {
    const part = yearPart({ price: row.price, termDays: row.termDays });
    if (!row.comparable || part === null || row.turnover === null) return null;
    return row.turnover === 0 ? 1e30 : part / row.turnover;
  },
};

const compare = ({ first, second }: { first: number | string; second: number | string }): number =>
  typeof first === 'number' && typeof second === 'number'
    ? first - second
    : String(first).localeCompare(String(second));

/** The same order as the real query: a row with no value last in either direction, ties by id. */
const byQuery =
  (query: AwardsQuery) =>
  (first: AwardRow, second: AwardRow): number => {
    const read = SORT_VALUES[query.sort];
    const [a, b] = [read(first), read(second)];
    if (a === null && b !== null) return 1;
    if (b === null && a !== null) return -1;
    const sign = query.direction === 'asc' ? 1 : -1;
    const byValue = a === null || b === null ? 0 : compare({ first: a, second: b });
    return sign * (byValue || first.id.localeCompare(second.id));
  };

/** What `listAwardRows` answers when the browser checks run: the made-up rows, filtered, sorted and cut. */
export const fixtureAwardRows = ({
  query,
  limit,
}: {
  query: AwardsQuery;
  limit: number;
}): AwardRow[] =>
  FIXTURE_ROWS.filter((row) => matches({ row, query }))
    .sort(byQuery(query))
    .slice(0, limit);

/** What `listAwards` answers when the browser checks run: the made-up rows, filtered, sorted and paged. */
export const listFixtureAwards = ({ query }: { query: AwardsQuery }): AwardsPage => {
  const found = FIXTURE_ROWS.filter((row) => matches({ row, query })).sort(byQuery(query));
  const pageCount = Math.max(1, Math.ceil(found.length / AWARDS_PAGE_SIZE));
  const page = Math.min(query.page, pageCount);
  const start = (page - 1) * AWARDS_PAGE_SIZE;
  return {
    rows: found.slice(start, start + AWARDS_PAGE_SIZE),
    total: found.length,
    page,
    pageCount,
    pageSize: AWARDS_PAGE_SIZE,
  };
};

/** The newest row first, as the real panels read the name (decision day, then id). */
const newestFirst = (rows: AwardRow[]): AwardRow[] =>
  [...rows].sort(
    (first, second) =>
      (second.decided ?? '').localeCompare(first.decided ?? '') || second.id.localeCompare(first.id)
  );

const distinct = (values: Array<string | null>): number =>
  new Set(values.filter((value) => value !== null)).size;

/** The reports the rows carry, then the fixture's own (which win for the same year), newest first. */
const reportsOf = ({ rows, winnerId }: { rows: AwardRow[]; winnerId: string }): PanelReport[] => {
  const byEnd = new Map<string, PanelReport>();
  for (const row of rows) {
    if (row.reportPeriodStart === null || row.reportPeriodEnd === null) continue;
    byEnd.set(row.reportPeriodEnd, {
      periodStart: row.reportPeriodStart,
      periodEnd: row.reportPeriodEnd,
      turnover: row.turnover,
      profit: null,
      equity: null,
      employees: row.employees,
    });
  }
  for (const report of FIXTURE_REPORTS[winnerId] ?? []) byEnd.set(report.periodEnd, report);
  return [...byEnd.values()]
    .sort((first, second) => second.periodEnd.localeCompare(first.periodEnd))
    .slice(0, PANEL_REPORTS_SHOWN);
};

/** What `loadWinnerPanel` answers when the browser checks run, from the made-up rows. */
export const fixtureWinnerPanel = ({ winnerId }: { winnerId: string }): WinnerFacts => {
  const rows = newestFirst(FIXTURE_ROWS.filter((row) => row.winnerCompanyId === winnerId));
  return {
    companyId: winnerId,
    name: rows.find((row) => row.winnerName !== null)?.winnerName ?? null,
    registered: rows[0]?.registered ?? null,
    terminated: FIXTURE_TERMINATED[winnerId] ?? null,
    reports: reportsOf({ rows, winnerId }),
    contracts: rows.length,
    buyers: distinct(rows.map((row) => row.authorityId)),
  };
};

/** A row's lot, as `LOT` in `awards-panels.ts`: the first two parts of its id. */
const lotOf = (row: AwardRow): string => row.id.split(':').slice(0, 2).join(':');

/** What `loadBuyerPanel` answers when the browser checks run. */
export const fixtureBuyerPanel = ({ authorityId }: { authorityId: string }): BuyerFacts => {
  const rows = newestFirst(FIXTURE_ROWS.filter((row) => row.authorityId === authorityId));
  // As `COUNTED_COMPETITION` in `awards.ts`: a competition, not a framework, with a number of tenders.
  const stated = rows.filter(
    (row) =>
      row.offers !== null &&
      isCountedCompetition({
        kind: row.procedureKind,
        framework: row.framework,
        lotFramework: FIXTURE_LOT_FRAMEWORKS[row.id] ?? null,
      })
  );
  return {
    authorityId,
    name: rows.find((row) => row.authorityName !== null)?.authorityName ?? null,
    contracts: rows.length,
    // The fixture's person row has a name, to prove the page never shows it; the real data has none.
    winners: distinct(
      rows.map((row) =>
        row.winnerKind === 'person' ? null : (row.winnerCompanyId ?? row.winnerName)
      )
    ),
    // Distinct lots, as `loadBuyerPanel` counts them.
    withOffers: new Set(stated.map(lotOf)).size,
    singleOffer: new Set(rows.filter((row) => row.oneTender).map(lotOf)).size,
    topWinners: topWinnersOf({ rows }),
  };
};
