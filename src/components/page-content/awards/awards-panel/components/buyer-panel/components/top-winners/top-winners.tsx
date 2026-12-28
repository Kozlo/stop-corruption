import NextLink from 'next/link';
import { Link, Table } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { TopWinner } from '@/types/award';
import { isWinnerId } from '@/utils/exact-ids';
import { listHref } from '@/utils/list-href';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

/**
 * Who won from this buyer most often: names and numbers of contracts, never a sum. A name leads
 * to the contracts of the two, which are as many as the number beside it; a company with no
 * Latvian number has no such list, so its name is plain. Nothing when no one won twice.
 */
export const TopWinners = ({
  authorityId,
  winners,
  locale,
  text,
}: {
  authorityId: string;
  winners: TopWinner[];
  locale: string;
  text: Dictionary['awards']['panel']['buyer']['top'];
}) => {
  if (winners.length === 0) return null;
  return (
    <Table
      caption={text.title}
      density="sm"
      rows={winners}
      getRowKey={(winner) => winner.companyId ?? winner.name ?? ''}
      columns={[
        {
          key: 'winner',
          header: text.winner,
          rowHeader: true,
          render: ({ companyId, name }) => {
            const shown = name === null ? companyId : shortenLegalForm({ name });
            return companyId !== null && isWinnerId({ id: companyId }) ? (
              <Link
                as={NextLink}
                href={listHref({ locale, params: { winnerId: companyId, authorityId } })}
              >
                {shown}
              </Link>
            ) : (
              shown
            );
          },
        },
        {
          key: 'contracts',
          header: text.contracts,
          align: 'end',
          render: ({ contracts }) => contracts.toLocaleString(locale),
        },
      ]}
    />
  );
};
