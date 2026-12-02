import { Alert, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { formatDate } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';
import { isStale } from '@/utils/data-freshness';

/** How fresh the data is: the last day whose notices are in. A warning, in words, when there is none or it is over three days old. */
export const FreshnessNote = ({
  day,
  today,
  locale,
  text,
}: {
  day: string | null;
  today: string;
  locale: string;
  text: Dictionary['awards']['freshness'];
}) => {
  const date = formatDate({ day, locale });
  if (day === null) return <Alert tone="warning">{text.none}</Alert>;
  if (isStale({ day, today })) {
    return (
      <Alert tone="warning">{formatMessage({ template: text.stale, values: { date } })}</Alert>
    );
  }
  return (
    <Text size="sm" tone="secondary">
      {formatMessage({ template: text.current, values: { date } })}
    </Text>
  );
};
