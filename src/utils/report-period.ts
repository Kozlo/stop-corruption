import { isLongTerm, yearPart } from '@/utils/contract-term';

const DAY = 86_400_000;
const MONTH_DAYS = 30.4375;

/**
 * How many months a financial year covers, from its first to its last day
 * (both counted), rounded: `2025-01-01` to `2025-12-31` is 12, a first year
 * that began on `2025-06-01` is 7. `null` when a date is missing or the
 * period runs backwards.
 */
export const periodMonths = ({
  start,
  end,
}: {
  start: string | null;
  end: string | null;
}): number | null => {
  if (start === null || end === null) return null;
  const days = (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / DAY + 1;
  return Number.isNaN(days) || days <= 0 ? null : Math.max(1, Math.round(days / MONTH_DAYS));
};

/** A year that is not about a year long (under 11 or over 13 months) is said so beside the figures. */
export const isUnusualPeriod = (months: number | null): boolean =>
  months !== null && (months < 11 || months > 13);

/**
 * What the badge of a row says, or `null` for no badge: only a comparable row
 * with a price above 0 has one. A turnover of 0 is `none`; one year's part of
 * the price (`yearPart`: the whole price unless the contract runs longer than
 * 366 days) at least the turnover is `times`, that part divided by the
 * turnover. `perYear` says the part is not the whole price.
 */
export const turnoverFlag = ({
  comparable,
  price,
  turnover,
  termDays,
}: {
  comparable: boolean;
  price: number | null;
  turnover: number | null;
  termDays: number | null;
}): { kind: 'none' } | { kind: 'times'; times: number; perYear: boolean } | null => {
  const part = yearPart({ price, termDays });
  if (!comparable || part === null || turnover === null || turnover < 0 || part <= 0) return null;
  if (turnover === 0) return { kind: 'none' };
  return part >= turnover
    ? { kind: 'times', times: part / turnover, perYear: isLongTerm({ termDays }) }
    : null;
};
