import { DescriptionList, Section, Table, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { PanelReport, WinnerFacts } from '@/types/award';
import { formatDate, formatEuros } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';
import { isUnusualPeriod, periodMonths } from '@/utils/report-period';

type PanelText = Dictionary['awards']['panel']['winner'];

const money = ({ amount, locale }: { amount: number | null; locale: string }): string =>
  amount === null ? '—' : formatEuros({ amount, locale });

/** The year the period ended, and its length in months when that is not about a year. */
const periodText = ({
  report,
  reportMonths,
}: {
  report: PanelReport;
  reportMonths: string;
}): string => {
  const months = periodMonths({ start: report.periodStart, end: report.periodEnd });
  const year = report.periodEnd.slice(0, 4);
  return isUnusualPeriod(months)
    ? `${year}, ${formatMessage({ template: reportMonths, values: { months: months ?? 0 } })}`
    : year;
};

const reportsTable = ({
  reports,
  locale,
  text,
  reportMonths,
}: {
  reports: PanelReport[];
  locale: string;
  text: PanelText;
  reportMonths: string;
}) => (
  <Table
    caption={text.reportsCaption}
    hideCaption
    density="sm"
    narrowLayout="cards"
    rows={reports}
    getRowKey={(report) => report.periodEnd}
    columns={[
      {
        key: 'period',
        header: text.period,
        rowHeader: true,
        nowrap: true,
        render: (report) => periodText({ report, reportMonths }),
      },
      {
        key: 'turnover',
        header: text.turnover,
        align: 'end',
        render: (report) => money({ amount: report.turnover, locale }),
      },
      {
        key: 'profit',
        header: text.profit,
        align: 'end',
        render: (report) => money({ amount: report.profit, locale }),
      },
      {
        key: 'equity',
        header: text.equity,
        align: 'end',
        render: (report) => money({ amount: report.equity, locale }),
      },
      {
        key: 'employees',
        header: text.employees,
        align: 'end',
        render: (report) => report.employees ?? '—',
      },
    ]}
  />
);

/**
 * What the list and the register's open data say about one winner, above the
 * list of its contracts: the name its latest award states, the number, the
 * registration, a removal from the register when there is one, how many
 * contracts the list holds and from how many buyers, and its newest annual
 * reports. Counts and the register's own figures only: no sum of prices and
 * no judgement. A number with no contracts in the list says so and shows nothing else.
 */
export const WinnerPanel = ({
  facts,
  locale,
  text,
  reportMonths,
}: {
  facts: WinnerFacts;
  locale: string;
  text: PanelText;
  /** The table's `reportMonths` template (`{months} mo.`). */
  reportMonths: string;
}) => {
  if (facts.contracts === 0) {
    return (
      <Section title={facts.companyId} headingLevel={2} surface="card">
        <Text>{formatMessage({ template: text.empty, values: { id: facts.companyId } })}</Text>
      </Section>
    );
  }
  const items = [
    { key: 'number', term: text.number, description: facts.companyId },
    {
      key: 'registered',
      term: text.registered,
      description: formatDate({ day: facts.registered, locale }),
    },
    ...(facts.terminated === null
      ? []
      : [
          {
            key: 'removed',
            term: text.removed,
            description: formatDate({ day: facts.terminated, locale }),
          },
        ]),
    { key: 'contracts', term: text.contracts, description: facts.contracts.toLocaleString(locale) },
    { key: 'buyers', term: text.buyers, description: facts.buyers.toLocaleString(locale) },
  ];
  return (
    <Section title={facts.name ?? facts.companyId} headingLevel={2} surface="card">
      <DescriptionList items={items} layout="grid" />
      <Section title={text.reportsTitle} headingLevel={3} headingSize="sm">
        {facts.reports.length === 0 ? (
          <Text tone="secondary">{text.noReports}</Text>
        ) : (
          reportsTable({ reports: facts.reports, locale, text, reportMonths })
        )}
      </Section>
    </Section>
  );
};
