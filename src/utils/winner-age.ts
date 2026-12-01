const parts = (day: string): { year: number; month: number; date: number } => {
  const [year = 0, month = 0, date = 0] = day.split('-').map(Number);
  return { year, month, date };
};

const daysInMonth = ({ year, month }: { year: number; month: number }): number =>
  new Date(Date.UTC(year, month, 0)).getUTCDate();

/**
 * How old a company was on the decision day, in whole calendar months (as
 * Postgres's `interval 'n months'` counts them: a registration on the 31st is
 * a month old on the last day of a shorter month), shown as years and months
 * when under two years; otherwise `null`. A registration after the decision,
 * or an unknown date, gives `null` too: no badge. Under one month is `0` and `0`.
 */
export const youngWinnerAge = ({
  registered,
  decided,
}: {
  registered: string | null;
  decided: string | null;
}): { years: number; months: number } | null => {
  if (registered === null || decided === null || registered > decided) return null;
  const from = parts(registered);
  const to = parts(decided);
  const reached = Math.min(from.date, daysInMonth(to));
  const months = (to.year - from.year) * 12 + (to.month - from.month) - (to.date < reached ? 1 : 0);
  if (months >= 24) return null;
  return { years: Math.floor(months / 12), months: months % 12 };
};

/** The company was registered after the decision day: a negative age, which the age filters still include. */
export const registeredAfterDecision = ({
  registered,
  decided,
}: {
  registered: string | null;
  decided: string | null;
}): boolean => registered !== null && decided !== null && registered > decided;
