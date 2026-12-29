import { AWARD_CSV_COLUMNS } from '@/constants/award-export';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';
import type { AwardCsvColumn } from '@/types/award-export';
import type { AwardRow, AwardsQuery } from '@/types/award';
import type { CpvNames } from '@/types/cpv';
import { atomFeed, type AtomEntry } from '@/utils/atom-feed';
import { viewOf } from '@/utils/award-view';
import { toCsv } from '@/utils/csv';
import { cpvName } from '@/utils/cpv-name';
import { formatDate, formatEuros } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';

type Cell = string | number | null;

const yesNo = ({ value, text }: { value: boolean; text: Dictionary['download'] }): string =>
  value ? text.yes : text.no;

/** What each column holds for one row. A private person's name is never stored, so it is never written. */
const cellsOf = ({
  row,
  dictionary,
  cpvNames,
}: {
  row: AwardRow;
  dictionary: Dictionary;
  cpvNames: CpvNames;
}): Record<AwardCsvColumn, Cell> => {
  const text = dictionary.download;
  return {
    decided: row.decided,
    authority: row.authorityName,
    authorityId: row.authorityId,
    buyerKind: dictionary.awards.buyerKinds[row.buyerKind],
    winner: row.winnerName,
    winnerId: row.winnerCompanyId,
    winnerKind: text.winnerKinds[row.winnerKind],
    parties: row.parties,
    price: row.price,
    framework: yesNo({ value: row.framework, text }),
    offers: row.offers,
    procedure: text.procedures[row.procedureKind],
    oneTender: yesNo({ value: row.oneTender, text }),
    atLimit: yesNo({ value: row.atLimit, text }),
    registered: row.registered,
    ageDays: row.ageDays,
    turnover: row.turnover,
    reportPeriodEnd: row.reportPeriodEnd,
    termDays: row.termDays,
    eisUrl: row.eisUrl,
    id: row.id,
    cpv: row.cpv,
    cpvName: cpvName({ code: row.cpv, names: cpvNames }),
    title: row.title,
  };
};

/** The CSV file of the rows: a line of headings in the language, then a line per row. */
export const awardsCsv = ({
  rows,
  dictionary,
  cpvNames,
}: {
  rows: AwardRow[];
  dictionary: Dictionary;
  /** What each code is called in the dictionary's language. */
  cpvNames: CpvNames;
}) =>
  toCsv({
    lines: [
      AWARD_CSV_COLUMNS.map((column) => dictionary.download.columns[column]),
      ...rows.map((row) => {
        const cells = cellsOf({ row, dictionary, cpvNames });
        return AWARD_CSV_COLUMNS.map((column) => cells[column]);
      }),
    ],
  });

/** The file name of a download: the view's id when the filters are exactly one view's. */
export const awardsCsvName = ({ query }: { query: AwardsQuery }): string => {
  const view = viewOf({ query });
  return view === null ? 'contracts.csv' : `contracts-${view}.csv`;
};

const entryOf = ({
  row,
  dictionary,
  locale,
  pageHref,
}: {
  row: AwardRow;
  dictionary: Dictionary;
  locale: Locale;
  pageHref: string;
}): AtomEntry => {
  const text = dictionary.download;
  const winner = row.winnerName ?? text.winnerKinds[row.winnerKind];
  const summary = [
    row.title === null
      ? null
      : formatMessage({ template: text.entrySubject, values: { title: row.title } }),
    row.price === null
      ? null
      : formatMessage({
          template: text.entryPrice,
          values: { price: formatEuros({ amount: row.price, locale }) },
        }),
    row.offers === null
      ? null
      : formatMessage({ template: text.entryOffers, values: { offers: row.offers } }),
    formatMessage({
      template: text.entryDecided,
      values: { day: formatDate({ day: row.decided, locale }) },
    }),
  ];
  return {
    id: `urn:uuid:${row.id}`,
    title: formatMessage({
      template: text.entryTitle,
      values: { winner, authority: row.authorityName ?? text.noBuyer },
    }),
    summary: summary.filter((part) => part !== null).join(' '),
    href: row.eisUrl ?? pageHref,
    updated: row.decided ?? '2000-01-01',
  };
};

/**
 * The Atom feed of the rows (newest first, as the caller asked for them). Its
 * title names the view when the filters are exactly one view's. `selfHref` is the
 * feed's own address and its id, so one filter set is one feed.
 */
export const awardsFeed = ({
  rows,
  dictionary,
  locale,
  query,
  selfHref,
  pageHref,
}: {
  rows: AwardRow[];
  dictionary: Dictionary;
  locale: Locale;
  query: AwardsQuery;
  selfHref: string;
  pageHref: string;
}): string => {
  const text = dictionary.download;
  const view = viewOf({ query });
  const name = view === null ? text.feedFiltered : dictionary.views.items[view].title;
  const entries = rows.map((row) => entryOf({ row, dictionary, locale, pageHref }));
  return atomFeed({
    head: {
      id: selfHref,
      title: formatMessage({
        template: text.feedTitle,
        values: { site: dictionary.site.name, name },
      }),
      subtitle: text.feedSubtitle,
      selfHref,
      pageHref,
      author: dictionary.site.name,
      updated: entries.reduce(
        (newest, entry) => (entry.updated > newest ? entry.updated : newest),
        '2000-01-01'
      ),
      language: locale,
    },
    entries,
  });
};
