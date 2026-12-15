import {
  Accordion,
  Alert,
  DescriptionList,
  Grid,
  Section,
  Stack,
  StatList,
  Table,
  Text,
} from '@nativefirst/ui';
import { TurnoverChart } from './components/turnover-chart';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { PanelReport, WinnerFacts } from '@/types/award';
import { formatCompactEuros, formatDate, formatEuros } from '@/utils/format-date';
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

const latestStats = ({
  latest,
  locale,
  text,
}: {
  latest: PanelReport | undefined;
  locale: string;
  text: PanelText;
}) =>
  latest === undefined
    ? []
    : [
        {
          key: 'turnover',
          label: text.turnover,
          value:
            latest.turnover === null
              ? '—'
              : formatCompactEuros({ amount: latest.turnover, locale }),
          description: latest.periodEnd.slice(0, 4),
        },
        {
          key: 'employees',
          label: text.employees,
          value: latest.employees === null ? '—' : latest.employees.toLocaleString(locale),
          description: latest.periodEnd.slice(0, 4),
        },
      ];

const chartPart = ({
  facts,
  locale,
  text,
}: {
  facts: WinnerFacts;
  locale: string;
  text: PanelText;
}) =>
  facts.reports.length === 0 ? (
    <Text tone="secondary">{text.noReports}</Text>
  ) : (
    <TurnoverChart reports={facts.reports} locale={locale} caption={text.chartCaption} />
  );

/**
 * What the list and the register's open data say about one winner, under the page's title (its
 * name) and above the list of its contracts: how many contracts the list holds and from how many
 * buyers, its latest turnover and staff, the number and the registration, a removal from the
 * register when there is one, and its newest annual reports as a chart with the figures in a
 * table behind it. Counts and the register's own figures only: no sum of prices and no
 * judgement. A number with no contracts in the list says so and shows nothing else.
 */
export const WinnerPanel = ({
  title,
  facts,
  locale,
  text,
  reportMonths,
}: {
  /** The card's heading: "At a glance", or the company's name beside a buyer's card. */
  title: string;
  facts: WinnerFacts;
  locale: string;
  text: PanelText;
  /** The table's `reportMonths` template (`{months} mo.`). */
  reportMonths: string;
}) => {
  if (facts.contracts === 0) {
    return (
      <Alert tone="info" role="note">
        {formatMessage({ template: text.empty, values: { id: facts.companyId } })}
      </Alert>
    );
  }
  return (
    <Section title={title} headingLevel={2} headingSize="sm" surface="card">
      {facts.terminated !== null && (
        <Alert tone="warning">
          {formatMessage({
            template: text.removedOn,
            values: { date: formatDate({ day: facts.terminated, locale }) },
          })}
        </Alert>
      )}
      <StatList
        variant="divided"
        items={[
          {
            key: 'contracts',
            label: text.contracts,
            value: facts.contracts.toLocaleString(locale),
          },
          { key: 'buyers', label: text.buyers, value: facts.buyers.toLocaleString(locale) },
          ...latestStats({ latest: facts.reports[0], locale, text }),
        ]}
      />
      <Grid columns={{ xs: 1, md: 3 }} gap="xl">
        <Stack gap="lg" className="sc-span-2">
          {chartPart({ facts, locale, text })}
        </Stack>
        <Stack>
          <DescriptionList
            layout="stacked"
            items={[
              { key: 'number', term: text.number, description: facts.companyId },
              {
                key: 'registered',
                term: text.registered,
                description: formatDate({ day: facts.registered, locale }),
              },
            ]}
          />
        </Stack>
      </Grid>
      {facts.reports.length > 0 && (
        <Accordion title={text.reportsTitle} headingLevel={3} variant="divided">
          {reportsTable({ reports: facts.reports, locale, text, reportMonths })}
        </Accordion>
      )}
    </Section>
  );
};
