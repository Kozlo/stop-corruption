import { Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

/**
 * The winner: the name with the legal form shortened and the company number
 * below it. A person is never named (the data holds no name): the cell says
 * "private person" in the page's language and shows no number.
 */
export const WinnerCell = ({
  row,
  text,
}: {
  row: AwardRow;
  text: Dictionary['awards']['table'];
}) => {
  if (row.winnerKind === 'person') return <Text as="span">{text.person}</Text>;
  const second = row.winnerCompanyId ?? (row.winnerKind === 'foreign' ? text.foreign : null);
  return (
    <Stack gap="xs">
      <Text as="span">{row.winnerName ? shortenLegalForm({ name: row.winnerName }) : '—'}</Text>
      {second && (
        <Text as="span" size="sm" tone="secondary">
          {second}
        </Text>
      )}
    </Stack>
  );
};
