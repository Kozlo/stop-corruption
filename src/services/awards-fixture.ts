import 'server-only';
import { AWARDS_PAGE_SIZE, SHARE_FACTORS } from '@/constants/awards';
import { FIXTURE_ROWS } from '@/services/awards-fixture-rows';
import type { AgeLimit, AwardRow, AwardsPage, AwardsQuery } from '@/types/award';
import { toSearchText } from '@/utils/search-text';

const AGE_DAYS: Record<AgeLimit, number> = { '6m': 183, '1y': 365, '2y': 730 };

const includes = ({ value, text }: { value: string | null; text: string }): boolean =>
  text === '' || (value !== null && toSearchText({ text: value }).includes(toSearchText({ text })));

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

/** The share filter, as `atLeastShare` in `awards.ts` has it: comparable, a price above 0, and the multiplied comparison. */
const matchesShare = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean => {
  if (query.share === undefined) return true;
  const factors = SHARE_FACTORS[query.share];
  return (
    row.comparable &&
    row.price !== null &&
    row.turnover !== null &&
    row.price > 0 &&
    row.price * factors.price >= row.turnover * factors.turnover
  );
};

const youngEnough = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  query.age === undefined || (row.ageDays !== null && row.ageDays < AGE_DAYS[query.age]);

const matches = ({ row, query }: { row: AwardRow; query: AwardsQuery }): boolean =>
  includes({ value: row.authorityName, text: query.authority }) &&
  includes({ value: row.winnerName, text: query.winner }) &&
  within({ value: row.price, min: query.priceMin, max: query.priceMax }) &&
  within({ value: row.offers, min: query.offersMin, max: query.offersMax }) &&
  within({ value: row.decided, min: query.from, max: query.to }) &&
  (query.buyerKind === undefined || row.buyerKind === query.buyerKind) &&
  matchesShare({ row, query }) &&
  youngEnough({ row, query });

const SORT_VALUES: Record<AwardsQuery['sort'], (row: AwardRow) => number | string | null> = {
  decided: (row) => row.decided,
  price: (row) => row.price,
  offers: (row) => row.offers,
  winner: (row) => row.winnerName,
  authority: (row) => row.authorityName,
  registered: (row) => row.registered,
  turnover: (row) => row.turnover,
  // The same as `SHARE` in `awards.ts`: a turnover of 0 is the largest share.
  share: (row) => {
    if (!row.comparable || row.price === null || row.turnover === null) return null;
    return row.turnover === 0 ? 1e30 : row.price / row.turnover;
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
