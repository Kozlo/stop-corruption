import NextLink from 'next/link';
import { Stack, Table, Text, type TableColumn, type TableSortDirection } from '@nativefirst/ui';
import { BuyerCell } from './components/buyer-cell';
import { EisCell } from './components/eis-cell';
import { FigureCell } from './components/figure-cell';
import { MarksCell } from './components/marks-cell';
import { WinnerCell } from './components/winner-cell';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow, AwardSort, SortDirection } from '@/types/award';
import { formatDate } from '@/utils/format-date';

const DIRECTIONS: Record<SortDirection, TableSortDirection> = {
  asc: 'ascending',
  desc: 'descending',
};

type ColumnText = {
  text: Dictionary['awards']['table'];
  buyerKinds: Dictionary['awards']['buyerKinds'];
  externalLabel: string;
  locale: string;
};

/**
 * The table's columns, each cell drawn by its own component, in the order a contract is read:
 * who won, from whom, for how much, against how many, its marks, and when. Each
 * figure says what it is and no more; every mark is in the one column "Marks". The
 * winner's registration date and turnover are on the winner's page, and both stay sorts.
 */
const awardColumns = ({
  text,
  buyerKinds,
  externalLabel,
  locale,
}: ColumnText): Array<TableColumn<AwardRow>> => [
  {
    key: 'winner',
    header: text.winner,
    sortable: true,
    rowHeader: true,
    render: (row) => <WinnerCell row={row} locale={locale} text={text} />,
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
    key: 'offers',
    header: text.offers,
    sortable: true,
    align: 'end',
    render: (row) => <FigureCell kind="offers" row={row} locale={locale} text={text} />,
  },
  {
    key: 'marks',
    header: text.marks,
    render: (row) => <MarksCell row={row} locale={locale} text={text} />,
  },
  {
    key: 'decided',
    header: text.decided,
    sortable: true,
    defaultDirection: 'descending',
    nowrap: true,
    // The tender's link sits under its decision date: a column of its own did not fit the page.
    render: (row) => (
      <Stack gap="xs">
        <Text as="span" className={row.decided === null ? 'sc-none' : undefined}>
          {formatDate({ day: row.decided, locale })}
        </Text>
        {row.eisUrl && <EisCell row={row} text={text} externalLabel={externalLabel} />}
      </Stack>
    ),
  },
];

/**
 * The columns less the hidden ones. The winner heads each row (and each card on a phone); with
 * the winner left out, the buyer does, and with both left out the decision date.
 */
const visibleColumns = ({
  columns,
  hidden,
}: {
  columns: Array<TableColumn<AwardRow>>;
  hidden: Array<'winner' | 'authority'>;
}): Array<TableColumn<AwardRow>> => {
  const shown = columns.filter((column) => !hidden.some((key) => key === column.key));
  if (shown.some((column) => column.rowHeader)) return shown;
  const head = shown.some((column) => column.key === 'authority') ? 'authority' : 'decided';
  return shown.map((column) => (column.key === head ? { ...column, rowHeader: true } : column));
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
  hidden = [],
}: {
  text: Dictionary['awards']['table'];
  buyerKinds: Dictionary['awards']['buyerKinds'];
  externalLabel: string;
  locale: string;
  rows: AwardRow[];
  sort: AwardSort;
  direction: SortDirection;
  getSortHref: (args: { sort: AwardSort; direction: SortDirection }) => string;
  /**
   * Columns left out: the winner's on one company's page and the buyer's on one buyer's page,
   * where every row would repeat the name in the title.
   */
  hidden?: Array<'winner' | 'authority'>;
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
    columns={visibleColumns({
      columns: awardColumns({ text, buyerKinds, externalLabel, locale }),
      hidden,
    })}
  />
);
