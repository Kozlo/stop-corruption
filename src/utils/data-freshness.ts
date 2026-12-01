/** How many days behind today the last imported day may be before the page warns. */
export const STALE_AFTER_DAYS = 3;

/** Today's date, `yyyy-mm-dd`, as it is in Riga: the feed's days are Latvian days. */
export const todayInRiga = ({ now }: { now: Date }): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Riga',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);

const DAY = 86_400_000;

/** No import yet, or the last imported day is more than three days before today: the page says so. */
export const isStale = ({ day, today }: { day: string | null; today: string }): boolean =>
  day === null ||
  (Date.parse(`${today}T00:00:00Z`) - Date.parse(`${day}T00:00:00Z`)) / DAY > STALE_AFTER_DAYS;
