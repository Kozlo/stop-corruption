import { Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { formatEuros } from '@/utils/format-date';
import { pluralise } from '@/utils/pluralise';
import { isLongTerm } from '@/utils/contract-term';
import { termLength } from '@/utils/term-length';

type TableText = Dictionary['awards']['table'];

/*
 * The two figure columns, the price and the number of tenders, are one component: a folder
 * under `src/components` holds at most five entries and the table has five cells. Their marks
 * are in the column "Marks" (`marks-cell`), so these say what the figure is and no more.
 * A dash carries `sc-none`: a phone's card leaves out a line that holds nothing else.
 */

interface FigureProps {
  row: AwardRow;
  locale: string;
  text: TableText;
}

/** How long a contract longer than a year runs, written for the language ("for 3 years"). */
const termText = ({
  termDays,
  locale,
  text,
}: {
  termDays: number;
  locale: string;
  text: TableText;
}) => {
  const { unit, count } = termLength({ termDays });
  return pluralise({ forms: unit === 'years' ? text.termYears : text.termMonths, count, locale });
};

/**
 * The price in whole euros, or a dash; a framework agreement says so below it
 * (its price is not one contract's), and so does a contract longer than a
 * year, how long it runs: the price is for all of it.
 */
const priceFigure = ({ row, locale, text }: FigureProps) => (
  <Stack gap="xs" align="end">
    <Text as="span" className={row.price === null ? 'sc-none' : undefined}>
      {row.price === null ? '—' : formatEuros({ amount: row.price, locale })}
    </Text>
    {row.framework && (
      <Text as="span" size="sm" tone="secondary">
        {text.framework}
      </Text>
    )}
    {row.termDays !== null && isLongTerm({ termDays: row.termDays }) && (
      <Text as="span" size="sm" tone="secondary">
        {termText({ termDays: row.termDays, locale, text })}
      </Text>
    )}
  </Stack>
);

/**
 * The number of tenders, or a dash, with what the eye should find under it
 * and only that: nothing for an ordinary competition, "without a call" for a
 * direct award, "procedure not stated" for a row whose notice gives no
 * procedure type.
 */
const offersFigure = ({ row, text }: FigureProps) => (
  <Stack gap="xs" align="end">
    <Text as="span" className={row.offers === null ? 'sc-none' : undefined}>
      {row.offers ?? '—'}
    </Text>
    {row.procedureKind === 'direct' && (
      <Text as="span" size="sm" tone="secondary">
        {text.procedureDirect}
      </Text>
    )}
    {row.procedureKind === 'unstated' && (
      <Text as="span" size="sm" tone="secondary">
        {text.procedureUnstated}
      </Text>
    )}
  </Stack>
);

const FIGURES = { price: priceFigure, offers: offersFigure };

/** The price column's cell (`kind="price"`) or the number of tenders' (`kind="offers"`). */
export const FigureCell = ({ kind, ...figure }: FigureProps & { kind: 'price' | 'offers' }) =>
  FIGURES[kind](figure);
