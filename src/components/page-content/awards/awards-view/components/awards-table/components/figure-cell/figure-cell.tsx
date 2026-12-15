import { Badge, Stack, Text, VisuallyHidden } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { formatEuros, formatTimes } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';
import { pluralise } from '@/utils/pluralise';
import { isUnusualPeriod, periodMonths, turnoverFlag } from '@/utils/report-period';
import { isLongTerm } from '@/utils/contract-term';
import { termLength } from '@/utils/term-length';

type TableText = Dictionary['awards']['table'];

/*
 * The three figure columns, the price, the winner's turnover and the number of
 * tenders, are one component: a folder under `src/components` holds at most five entries and
 * the table already had five cells.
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
 * year, how long it runs: the price is for all of it. A small procurement
 * priced at 95% of its limit or more has the badge "at the limit" (read aloud
 * with what limit).
 */
const priceFigure = ({ row, locale, text }: FigureProps) => (
  <Stack gap="xs" align="end">
    <Text as="span">{row.price === null ? '—' : formatEuros({ amount: row.price, locale })}</Text>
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
    {row.atLimit && (
      <Badge tone="warning">
        {text.atLimit}
        <VisuallyHidden>{text.atLimitRest}</VisuallyHidden>
      </Badge>
    )}
  </Stack>
);

const detailsOf = ({ row, locale, text }: { row: AwardRow; locale: string; text: TableText }) => {
  const months = periodMonths({ start: row.reportPeriodStart, end: row.reportPeriodEnd });
  return [
    row.reportPeriodEnd === null ? null : row.reportPeriodEnd.slice(0, 4),
    isUnusualPeriod(months)
      ? formatMessage({ template: text.reportMonths, values: { months: months ?? 0 } })
      : null,
    row.employees === null
      ? null
      : pluralise({ forms: text.employees, count: row.employees, locale }),
  ].filter((part) => part !== null);
};

/**
 * The winner's turnover in its last finished year before the decision, in
 * whole euros, or a dash; below it the year, the length of a year that is not
 * about twelve months, and the employees. A badge only on a comparable row
 * whose price is at least the turnover (or whose turnover is 0): two numbers
 * side by side, never a verdict.
 */
const turnoverFigure = ({ row, locale, text }: FigureProps) => {
  const details = detailsOf({ row, locale, text });
  const flag = turnoverFlag(row);
  return (
    <Stack gap="xs" align="start">
      <Text as="span">
        {row.turnover === null ? '—' : formatEuros({ amount: row.turnover, locale })}
      </Text>
      {details.length > 0 && (
        <Text as="span" size="sm" tone="secondary">
          {details.join(', ')}
        </Text>
      )}
      {flag?.kind === 'times' && (
        <Badge tone="warning">
          {formatMessage({
            template: flag.perYear ? text.turnoverTimesYear : text.turnoverTimes,
            values: { times: formatTimes({ times: flag.times, locale }) },
          })}
          <VisuallyHidden>
            {flag.perYear ? text.turnoverTimesYearRest : text.turnoverTimesRest}
          </VisuallyHidden>
        </Badge>
      )}
      {flag?.kind === 'none' && <Badge tone="warning">{text.noTurnover}</Badge>}
    </Stack>
  );
};

/**
 * The number of tenders, or a dash, with what the eye should find under it
 * and only that: nothing for an ordinary competition, "without a call" for a
 * direct award, "procedure not stated" for a row whose notice gives no
 * procedure type, and the badge "one tender" (read aloud "in a competition")
 * for the mark.
 */
const offersFigure = ({ row, text }: FigureProps) => (
  <Stack gap="xs" align="end">
    <Text as="span">{row.offers ?? '—'}</Text>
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
    {row.oneTender && (
      <Badge tone="warning">
        {text.oneTender}
        <VisuallyHidden>{text.oneTenderRest}</VisuallyHidden>
      </Badge>
    )}
  </Stack>
);

const FIGURES = { price: priceFigure, turnover: turnoverFigure, offers: offersFigure };

/** The price column's cell (`kind="price"`), the winner's turnover column's (`kind="turnover"`) or the number of tenders' (`kind="offers"`). */
export const FigureCell = ({
  kind,
  ...figure
}: FigureProps & { kind: 'price' | 'turnover' | 'offers' }) => FIGURES[kind](figure);
