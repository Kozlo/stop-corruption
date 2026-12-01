import { Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { formatEuros } from '@/utils/format-date';

/** The price in whole euros, or a dash; a framework agreement says so below it (its price is not one contract's). */
export const PriceCell = ({
  row,
  locale,
  text,
}: {
  row: AwardRow;
  locale: string;
  text: Dictionary['awards']['table'];
}) => (
  <Stack gap="xs">
    <Text as="span">{row.price === null ? '—' : formatEuros({ amount: row.price, locale })}</Text>
    {row.framework && (
      <Text as="span" size="sm" tone="secondary">
        {text.framework}
      </Text>
    )}
  </Stack>
);
