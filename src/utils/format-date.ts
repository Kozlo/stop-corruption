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

/** A whole number of euros as the language writes it, with the sign: `2 370 052 €`. */
export const formatEuros = ({ amount, locale }: { amount: number; locale: string }): string =>
  new Intl.NumberFormat(FORMAT_LOCALES[locale] ?? locale, {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(amount);
