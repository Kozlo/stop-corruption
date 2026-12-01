import { YOUNG_WINNER_DAYS } from '@/constants/awards';

/**
 * How old a company was on the decision day, in whole years and months, when
 * that is under two years; otherwise `null`. A negative age (registered after
 * the decision) and an unknown one give `null` too: no badge.
 */
export const youngWinnerAge = ({
  days,
}: {
  days: number | null;
}): { years: number; months: number } | null => {
  if (days === null || days < 0 || days >= YOUNG_WINNER_DAYS) return null;
  const months = Math.max(1, Math.round(days / 30.4));
  return { years: Math.floor(months / 12), months: months % 12 };
};
