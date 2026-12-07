import NextLink from 'next/link';
import { Badge, Link, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { isAuthorityId } from '@/utils/exact-ids';
import { listHref } from '@/utils/list-href';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

/**
 * The buyer: its name, its number, and a short tag when the procurement is not
 * a public body's own. The name links to the list of this buyer's contracts; a
 * buyer who is a private person has no name or number and no link.
 */
export const BuyerCell = ({
  row,
  locale,
  kinds,
  person,
}: {
  row: AwardRow;
  locale: string;
  kinds: Dictionary['awards']['buyerKinds'];
  /** What a buyer who is a private person is called: the name is never stored. */
  person: string;
}) => {
  const id = row.authorityId;
  const name = row.authorityName === null ? person : shortenLegalForm({ name: row.authorityName });
  const linked = row.authorityName !== null && id !== null && isAuthorityId({ id });
  return (
    <Stack gap="xs">
      {linked ? (
        <Link as={NextLink} href={listHref({ locale, params: { authorityId: id } })}>
          {name}
        </Link>
      ) : (
        <Text as="span">{name}</Text>
      )}
      {id && (
        <Text as="span" size="sm" tone="secondary">
          {id}
        </Text>
      )}
      {row.buyerKind !== 'public' && <Badge variant="tint">{kinds[row.buyerKind]}</Badge>}
    </Stack>
  );
};
