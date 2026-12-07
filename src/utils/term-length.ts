const MONTH_DAYS = 30.4375;
const MONTHS_PER_YEAR = 12;

/**
 * How long a contract runs, in words a row can show: whole years when the
 * term is a whole number of years to the nearest month (1826 days is 5 years),
 * else months (400 days is 13). Only a term longer than a year reaches it.
 */
export const termLength = ({
  termDays,
}: {
  termDays: number;
}): { unit: 'years' | 'months'; count: number } => {
  const months = Math.max(1, Math.round(termDays / MONTH_DAYS));
  return months % MONTHS_PER_YEAR === 0
    ? { unit: 'years', count: months / MONTHS_PER_YEAR }
    : { unit: 'months', count: months };
};
