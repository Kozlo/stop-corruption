import { Badge, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { formatTimes } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';
import { turnoverFlag } from '@/utils/report-period';
import { registeredAfterDecision, youngWinnerAge } from '@/utils/winner-age';

type TableText = Dictionary['awards']['table'];

const ageText = ({ age, text }: { age: { years: number; months: number }; text: TableText }) => {
  if (age.years === 0 && age.months === 0) return text.ageUnderMonth;
  if (age.years === 0) return formatMessage({ template: text.ageMonths, values: age });
  const template = age.months === 0 ? text.ageYears : text.ageYearsMonths;
  return formatMessage({ template, values: age });
};

interface MarkArgs {
  row: AwardRow;
  locale: string;
  text: TableText;
}

/** "winner 7 mo. old" for a winner under two years old on the decision day, else null. */
const ageMark = ({ row, text }: MarkArgs) => {
  const age = youngWinnerAge({ registered: row.registered, decided: row.decided });
  return (
    age && formatMessage({ template: text.winnerAge, values: { age: ageText({ age, text }) } })
  );
};

/** "contract 2.5× the turnover", or that the winner had no turnover, on a comparable row. */
const turnoverMark = ({ row, locale, text }: MarkArgs) => {
  const flag = turnoverFlag(row);
  if (flag?.kind === 'none') return text.noTurnover;
  if (flag?.kind !== 'times') return null;
  const times = formatMessage({
    template: flag.perYear ? text.turnoverTimesYear : text.turnoverTimes,
    values: { times: formatTimes({ times: flag.times, locale }) },
  });
  return `${times}${flag.perYear ? text.turnoverTimesYearRest : text.turnoverTimesRest}`;
};

/** Every mark a row has, as the words of its badge, in the order the columns before it come. */
const marksOf = (args: MarkArgs) => {
  const { row, text } = args;
  return [
    ageMark(args),
    registeredAfterDecision({ registered: row.registered, decided: row.decided }) &&
      text.registeredAfter,
    row.atLimit && `${text.atLimit}${text.atLimitRest}`,
    row.oneTender && `${text.oneTender}${text.oneTenderRest}`,
    turnoverMark(args),
  ].filter((mark): mark is string => typeof mark === 'string');
};

/**
 * The column "Marks": every mark of the row in one place, each a badge
 * written out in full, so that a reader new to the list knows where to look and
 * the figures beside it stay plain. A row with no mark has a dash, as every empty
 * cell of the table has (`sc-none`: on a phone, where each row is a card, the
 * whole line of an empty cell is left out).
 */
export const MarksCell = ({
  row,
  locale,
  text,
}: {
  row: AwardRow;
  locale: string;
  text: TableText;
}) => {
  const marks = marksOf({ row, locale, text });
  if (marks.length === 0) {
    return (
      <Text as="span" className="sc-none">
        —
      </Text>
    );
  }
  return (
    <Stack gap="xs" align="start">
      {marks.map((mark) => (
        <Badge key={mark} tone="warning">
          {mark}
        </Badge>
      ))}
    </Stack>
  );
};
