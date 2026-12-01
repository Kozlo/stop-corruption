import { IMPORT_DEFAULT_DAYS, IMPORT_MAX_DAYS, IMPORT_TIME_ZONE } from '@/constants/import';
import { AWARDS_YEAR_MAX, AWARDS_YEAR_MIN } from '@/constants/awards';

const DAY_MS = 86_400_000;

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** A day as `yyyy-mm-dd` in Riga time. */
export const rigaDay = ({ now }: { now: number }): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: IMPORT_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(now));

/** The day as a number of days since 1970, or null when the text is not a real day in range. */
const dayNumber = ({ text }: { text: string }): number | null => {
  const match = ISO_DAY.exec(text);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  if (year < AWARDS_YEAR_MIN || year > AWARDS_YEAR_MAX) return null;
  const time = Date.UTC(year, month - 1, day);
  const date = new Date(time);
  const real = date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real ? time / DAY_MS : null;
};

const dayText = ({ number }: { number: number }): string =>
  new Date(number * DAY_MS).toISOString().slice(0, 10);

const daysBetween = ({ first, last }: { first: number; last: number }): string[] =>
  Array.from({ length: last - first + 1 }, (_, offset) => dayText({ number: first + offset }));

export type DayPlan = { days: string[] } | { error: string };

interface Params {
  date: string | null;
  from: string | null;
  to: string | null;
}

const bounds = ({ params, yesterday }: { params: Params; yesterday: number }) => {
  if (params.date !== null) {
    const day = dayNumber({ text: params.date });
    return day === null ? null : { first: day, last: day };
  }
  if (params.from === null && params.to === null) {
    return { first: yesterday - (IMPORT_DEFAULT_DAYS - 1), last: yesterday };
  }
  const first = params.from === null ? null : dayNumber({ text: params.from });
  const last = params.to === null ? null : dayNumber({ text: params.to });
  return first === null || last === null ? null : { first, last };
};

const hasBothKinds = (params: Params): boolean =>
  params.date !== null && (params.from !== null || params.to !== null);

/**
 * The days to import, oldest first (a correction then follows what it
 * corrects). Without parameters: yesterday in Riga time and the six days
 * before. `date`, or `from` and `to` (at most 62 days), name others. A day
 * after yesterday has no file yet, so it is refused.
 */
export const planDays = ({ params, now }: { params: Params; now: number }): DayPlan => {
  const yesterday = (dayNumber({ text: rigaDay({ now }) }) ?? 0) - 1;
  if (hasBothKinds(params)) return { error: 'Use date, or from and to, not both' };
  const range = bounds({ params, yesterday });
  if (range === null) return { error: 'date, from and to are yyyy-mm-dd days, and from needs to' };
  if (range.last < range.first) return { error: 'from is after to' };
  if (range.last > yesterday) return { error: 'The newest day that has a file is yesterday' };
  if (range.last - range.first + 1 > IMPORT_MAX_DAYS) {
    return { error: `A range is at most ${IMPORT_MAX_DAYS} days` };
  }
  return { days: daysBetween(range) };
};
