import { Badge, Stack, Text, VisuallyHidden } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { formatEuros, formatTimes } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';
import { pluralise } from '@/utils/pluralise';
import { isUnusualPeriod, periodMonths, turnoverFlag } from '@/utils/report-period';

type TableText = Dictionary['awards']['table'];

/*
 * The two figure columns, the price and the winner's turnover, are one
 * component: a folder under `src/components` holds at most five entries and
 * the table already had five cells.
 */

interface FigureProps {
  row: AwardRow;
  locale: string;
  text: TableText;
}

/** The price in whole euros, or a dash; a framework agreement says so below it (its price is not one contract's). */
const priceFigure = ({ row, locale, text }: FigureProps) => (
  <Stack gap="xs">
    <Text as="span">{row.price === null ? '—' : formatEuros({ amount: row.price, locale })}</Text>
    {row.framework && (
      <Text as="span" size="sm" tone="secondary">
        {text.framework}
      </Text>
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
            template: text.turnoverTimes,
            values: { times: formatTimes({ times: flag.times, locale }) },
          })}
          <VisuallyHidden>{text.turnoverTimesRest}</VisuallyHidden>
        </Badge>
      )}
      {flag?.kind === 'none' && <Badge tone="warning">{text.noTurnover}</Badge>}
    </Stack>
  );
};

/** The price column's cell (`kind="price"`) or the winner's turnover column's (`kind="turnover"`). */
export const FigureCell = ({ kind, ...figure }: FigureProps & { kind: 'price' | 'turnover' }) =>
  kind === 'price' ? priceFigure(figure) : turnoverFigure(figure);
