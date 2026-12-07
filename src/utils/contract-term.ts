import { DAYS_PER_YEAR, YEAR_TERM_MAX_DAYS } from '@/constants/awards';

/*
 * The TypeScript side of the contract's term and of one year's part of its
 * price: `TERM_DAYS` and `YEAR_PRICE` in `src/services/awards.ts` are the SQL
 * side, and `awards-definitions-database.test.ts` checks that the two agree.
 */

const DAY = 86_400_000;

const dayNumber = (day: string): number => Date.parse(`${day}T00:00:00Z`) / DAY;

/**
 * Days from the contract's start, or else its conclusion, to its end: the
 * end less the start, as `date - date` is in Postgres. Null when the end is
 * not stated, or neither the start nor the conclusion is. A term of 0 days,
 * or one that runs backwards, is a number like any other.
 */
export const contractTermDays = ({
  concluded,
  contractStart,
  contractEnd,
}: {
  concluded: string | null;
  contractStart: string | null;
  contractEnd: string | null;
}): number | null => {
  const from = contractStart ?? concluded;
  if (contractEnd === null || from === null) return null;
  return Math.round(dayNumber(contractEnd) - dayNumber(from));
};

/** Whether the turnover is set against one year's part of the price rather than the whole of it. */
export const isLongTerm = ({ termDays }: { termDays: number | null }): boolean =>
  termDays !== null && termDays > YEAR_TERM_MAX_DAYS;

/**
 * One year's part of the price: the price itself when the term is not stated
 * or is at most 380 days (`YEAR_TERM_MAX_DAYS`; 0 days included), else `price * 365.25 / term`.
 * Null when there is no price.
 */
export const yearPart = ({
  price,
  termDays,
}: {
  price: number | null;
  termDays: number | null;
}): number | null => {
  if (price === null) return null;
  return termDays !== null && isLongTerm({ termDays }) ? (price * DAYS_PER_YEAR) / termDays : price;
};
