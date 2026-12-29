import NextLink from 'next/link';
import { Badge, Link, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { isAuthorityId } from '@/utils/exact-ids';
import { formatMessage } from '@/utils/format-message';
import { listHref } from '@/utils/list-href';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

/**
 * The buyer: its name, what it bought, and a short tag when the procurement is
 * not a public body's own. The name links to the list of this buyer's contracts, where its
 * number is; a buyer who is a private person has no name and no link.
 */
export const BuyerCell = ({
  row,
  locale,
  kinds,
  text,
  bought,
}: {
  row: AwardRow;
  locale: string;
  kinds: Dictionary['awards']['buyerKinds'];
  text: Dictionary['awards']['table'];
  /** The name of what was bought, or null when the notice does not say. */
  bought: string | null;
}) => {
  const id = row.authorityId;
  const name =
    row.authorityName === null ? text.person : shortenLegalForm({ name: row.authorityName });
  const linked = row.authorityName !== null && id !== null && isAuthorityId({ id });
  // `align="start"`: the tag is as wide as its words, not the column.
  return (
    <Stack gap="xs" align="start">
      {linked ? (
        <Link as={NextLink} href={listHref({ locale, params: { authorityId: id } })}>
          {name}
        </Link>
      ) : (
        <Text as="span">{name}</Text>
      )}
      {bought !== null && (
        <Text as="span" size="sm" tone="secondary" className="sc-bought">
          {formatMessage({ template: text.bought, values: { name: bought } })}
        </Text>
      )}
      {row.buyerKind !== 'public' && <Badge variant="tint">{kinds[row.buyerKind]}</Badge>}
    </Stack>
  );
};
