import { Badge, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

/** The buyer: its name, its number, and a short tag when the procurement is not a public body's own. */
export const BuyerCell = ({
  row,
  kinds,
  person,
}: {
  row: AwardRow;
  kinds: Dictionary['awards']['buyerKinds'];
  /** What a buyer who is a private person is called: the name is never stored. */
  person: string;
}) => (
  <Stack gap="xs">
    <Text as="span">
      {row.authorityName === null ? person : shortenLegalForm({ name: row.authorityName })}
    </Text>
    {row.authorityId && (
      <Text as="span" size="sm" tone="secondary">
        {row.authorityId}
      </Text>
    )}
    {row.buyerKind !== 'public' && <Badge variant="tint">{kinds[row.buyerKind]}</Badge>}
  </Stack>
);
