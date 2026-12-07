import NextLink from 'next/link';
import { Table, type TableSortDirection } from '@nativefirst/ui';
import { BuyerCell } from './components/buyer-cell';
import { EisCell } from './components/eis-cell';
import { FigureCell } from './components/figure-cell';
import { RegisteredCell } from './components/registered-cell';
import { WinnerCell } from './components/winner-cell';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow, AwardSort, SortDirection } from '@/types/award';
import { formatDate } from '@/utils/format-date';

const DIRECTIONS: Record<SortDirection, TableSortDirection> = {
  asc: 'ascending',
  desc: 'descending',
};

/**
 * The rows, as a table that cards on a phone. The rows are already in the
 * order of `sort`; each sortable header is a link that keeps the filters
 * (`getSortHref`), so sorting needs no script.
 */
export const AwardsTable = ({
  text,
  buyerKinds,
  externalLabel,
  locale,
  rows,
  sort,
  direction,
  getSortHref,
}: {
  text: Dictionary['awards']['table'];
  buyerKinds: Dictionary['awards']['buyerKinds'];
  externalLabel: string;
  locale: string;
  rows: AwardRow[];
  sort: AwardSort;
  direction: SortDirection;
  getSortHref: (args: { sort: AwardSort; direction: SortDirection }) => string;
}) => (
  <Table
    caption={text.caption}
    hideCaption
    density="sm"
    narrowLayout="cards"
    linkAs={NextLink}
    rows={rows}
    getRowKey={(row) => row.id}
    sort={{ key: sort, direction: DIRECTIONS[direction] }}
    getSortHref={(key, wanted) =>
      getSortHref({
        sort: key as AwardSort,
        direction: wanted === 'ascending' ? 'asc' : 'desc',
      })
    }
    columns={[
      {
        key: 'winner',
        header: text.winner,
        sortable: true,
        rowHeader: true,
        render: (row) => <WinnerCell row={row} locale={locale} text={text} />,
      },
      {
        key: 'registered',
        header: text.registered,
        sortable: true,
        defaultDirection: 'descending',
        nowrap: true,
        render: (row) => <RegisteredCell row={row} locale={locale} text={text} />,
      },
      {
        key: 'authority',
        header: text.authority,
        sortable: true,
        render: (row) => (
          <BuyerCell row={row} locale={locale} kinds={buyerKinds} person={text.person} />
        ),
      },
      {
        key: 'price',
        header: text.price,
        sortable: true,
        defaultDirection: 'descending',
        align: 'end',
        render: (row) => <FigureCell kind="price" row={row} locale={locale} text={text} />,
      },
      {
        key: 'turnover',
        header: text.turnover,
        label: text.turnoverLabel,
        sortable: true,
        defaultDirection: 'descending',
        render: (row) => <FigureCell kind="turnover" row={row} locale={locale} text={text} />,
      },
      {
        key: 'offers',
        header: text.offers,
        sortable: true,
        align: 'end',
        render: (row) => <FigureCell kind="offers" row={row} locale={locale} text={text} />,
      },
      {
        key: 'decided',
        header: text.decided,
        sortable: true,
        defaultDirection: 'descending',
        nowrap: true,
        render: (row) => formatDate({ day: row.decided, locale }),
      },
      {
        key: 'tender',
        header: text.tender,
        render: (row) => <EisCell row={row} text={text} externalLabel={externalLabel} />,
      },
    ]}
  />
);
