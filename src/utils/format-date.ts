/** The language of each site language's dates and numbers: day, month, year in the local order. */
const FORMAT_LOCALES: Record<string, string> = { lv: 'lv-LV', en: 'en-GB', ru: 'ru-RU' };

/** `2026-11-30` as the language writes it (`30.11.2026`); `—` for no date. Read in UTC, so no day shifts. */
export const formatDate = ({ day, locale }: { day: string | null; locale: string }): string =>
  day === null
    ? '—'
    : new Intl.DateTimeFormat(FORMAT_LOCALES[locale] ?? locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        timeZone: 'UTC',
      }).format(new Date(`${day}T00:00:00Z`));

// `useGrouping: 'always'` (ES2023) is not in this project's TypeScript library
// yet. Without it Latvian and Russian leave four digits ungrouped (8200).
const EURO_OPTIONS = {
  style: 'currency',
  currency: 'EUR',
  maximumFractionDigits: 0,
  useGrouping: 'always',
} as unknown as Intl.NumberFormatOptions;

/** A whole number of euros as the language writes it, grouped from four digits: `8 200 €`. */
export const formatEuros = ({ amount, locale }: { amount: number; locale: string }): string =>
  new Intl.NumberFormat(FORMAT_LOCALES[locale] ?? locale, EURO_OPTIONS).format(amount);

/** How many times as large, with one decimal below 10 and none from 10 up: `2.5`, `12`. The digits follow the rounded value, so 9.96 is `10`. */
export const formatTimes = ({ times, locale }: { times: number; locale: string }): string => {
  const rounded = Math.round(times * 10) / 10;
  const digits = rounded < 10 ? 1 : 0;
  return new Intl.NumberFormat(FORMAT_LOCALES[locale] ?? locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(rounded);
};

/**
 * A share between 0 and 1 as a whole percent in the language's own way: `38 %`, `38%`. Only
 * all of it reads 100% and only none of it reads 0%: a share in between stays within 1 to 99.
 */
export const formatPercent = ({ share, locale }: { share: number; locale: string }): string => {
  const whole =
    share <= 0 || share >= 1
      ? share
      : Math.min(0.99, Math.max(0.01, Math.round(share * 100) / 100));
  return new Intl.NumberFormat(FORMAT_LOCALES[locale] ?? locale, {
    style: 'percent',
    maximumFractionDigits: 0,
  }).format(whole);
};

/** A sum of euros, short, for a chart's label: `€1.2M`, `1,2 milj. €`. Whole euros below a thousand. */
export const formatCompactEuros = ({
  amount,
  locale,
}: {
  amount: number;
  locale: string;
}): string =>
  new Intl.NumberFormat(FORMAT_LOCALES[locale] ?? locale, {
    style: 'currency',
    currency: 'EUR',
    notation: 'compact',
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  }).format(amount);

/** A count as the language writes it, grouped from four digits: `84 655`, `84,655`. */
export const formatCount = ({ count, locale }: { count: number; locale: string }): string =>
  new Intl.NumberFormat(FORMAT_LOCALES[locale] ?? locale, {
    maximumFractionDigits: 0,
    useGrouping: 'always',
  } as unknown as Intl.NumberFormatOptions).format(count);
