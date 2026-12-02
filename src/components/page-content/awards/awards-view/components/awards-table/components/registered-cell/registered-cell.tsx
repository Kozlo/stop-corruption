import { Badge, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { formatDate } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';
import { registeredAfterDecision, youngWinnerAge } from '@/utils/winner-age';

const ageText = ({
  age,
  text,
}: {
  age: { years: number; months: number };
  text: Dictionary['awards']['table'];
}): string => {
  if (age.years === 0 && age.months === 0) return text.ageUnderMonth;
  if (age.years === 0) return formatMessage({ template: text.ageMonths, values: age });
  const template = age.months === 0 ? text.ageYears : text.ageYearsMonths;
  return formatMessage({ template, values: age });
};

/** The registration date, with a badge saying how old the company was when the contract was decided, if under two years. */
export const RegisteredCell = ({
  row,
  locale,
  text,
}: {
  row: AwardRow;
  locale: string;
  text: Dictionary['awards']['table'];
}) => {
  const age = youngWinnerAge({ registered: row.registered, decided: row.decided });
  const after = registeredAfterDecision({ registered: row.registered, decided: row.decided });
  return (
    <Stack gap="xs" align="start">
      <Text as="span">{formatDate({ day: row.registered, locale })}</Text>
      {age && <Badge tone="warning">{ageText({ age, text })}</Badge>}
      {after && <Badge tone="warning">{text.registeredAfter}</Badge>}
    </Stack>
  );
};
