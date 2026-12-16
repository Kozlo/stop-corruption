import NextLink from 'next/link';
import { Link, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { isWinnerId } from '@/utils/exact-ids';
import { listHref } from '@/utils/list-href';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

/**
 * The winner: the name with the legal form shortened, and "foreign company"
 * below a foreign one. The company number is on the winner's own page, which
 * the name links to: in the list it was one more line to read on every row.
 * The name links to the list of this winner's contracts, for a
 * Latvian company with an 11-digit number only: a foreign company has no
 * number to filter by. A person is never named (the data holds no name): the
 * cell says "private person" in the page's language and has no link.
 */
export const WinnerCell = ({
  row,
  locale,
  text,
}: {
  row: AwardRow;
  locale: string;
  text: Dictionary['awards']['table'];
}) => {
  if (row.winnerKind === 'person') return <Text as="span">{text.person}</Text>;
  const name = row.winnerName ? shortenLegalForm({ name: row.winnerName }) : '—';
  const id = row.winnerCompanyId;
  const linked = row.winnerName !== null && id !== null && isWinnerId({ id });
  return (
    <Stack gap="xs">
      {linked ? (
        <Link as={NextLink} href={listHref({ locale, params: { winnerId: id } })}>
          {name}
        </Link>
      ) : (
        <Text as="span">{name}</Text>
      )}
      {row.winnerKind === 'foreign' && (
        <Text as="span" size="sm" tone="secondary">
          {text.foreign}
        </Text>
      )}
    </Stack>
  );
};
