import { AWARDS_YEAR_MAX, AWARDS_YEAR_MIN } from '@/constants/awards';

const FEED_DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

/** Whether year, month and day name a real day (31 February is not one). */
const isRealDay = ({ year, month, day }: { year: number; month: number; day: number }): boolean => {
  if (year < AWARDS_YEAR_MIN || year > AWARDS_YEAR_MAX) return false;
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

/** The feed's `dd/mm/yyyy` as `yyyy-mm-dd`; null for anything else, or a day that does not exist. */
export const feedDateToIso = ({ text }: { text: string | null }): string | null => {
  const match = text === null ? null : FEED_DATE.exec(text.trim());
  if (!match) return null;
  const [, dd = '', mm = '', yyyy = ''] = match;
  const parts = { year: Number(yyyy), month: Number(mm), day: Number(dd) };
  return isRealDay(parts) ? `${yyyy}-${mm}-${dd}` : null;
};
