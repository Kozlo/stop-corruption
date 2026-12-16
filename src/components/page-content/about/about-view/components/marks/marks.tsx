import { Alert, Badge, Grid, Stack, Text } from '@nativefirst/ui';
import { AgeDiagram } from './components/age-diagram';
import { MarkCard } from './components/mark-card';
import { ProcedureDiagram } from './components/procedure-diagram';
import { TendersDiagram } from './components/tenders-diagram';
import { TurnoverDiagram } from './components/turnover-diagram';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { formatTimes } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';

type MarksText = Dictionary['about']['marks'];
type TableText = Dictionary['awards']['table'];

/** The turnover mark's two badges, as the list writes them. */
const turnoverBadges = ({ table, locale }: { table: TableText; locale: string }) => (
  <>
    <Badge tone="warning">
      {formatMessage({
        template: table.turnoverTimes,
        values: { times: formatTimes({ times: 2, locale }) },
      })}
    </Badge>
    <Badge tone="warning">
      {formatMessage({
        template: table.turnoverTimesYear,
        values: { times: formatTimes({ times: 1.2, locale }) },
      })}
    </Badge>
  </>
);

/**
 * The warning that a mark is a question, then the four marks as cards, two side by side from
 * 900px: each with its picture, the badge the list draws for it, and its full explanation folded
 * under it. The badges are made with the table's own words, so the page and the list always
 * agree. The turnover card shows the plain comparison; the one for a long contract is folded
 * with the text that explains it.
 */
export const Marks = ({
  text,
  warning,
  table,
  locale,
}: {
  text: MarksText;
  warning: Dictionary['about']['mark'];
  table: TableText;
  locale: string;
}) => {
  const labels = { inList: text.inList, details: text.details };
  return (
    <Stack gap="lg">
      <Alert tone="warning" role="note" title={warning.title}>
        {warning.body}
      </Alert>
      <Text tone="secondary">{text.lead}</Text>
      <Grid columns={{ xs: 1, md: 2 }} gap="lg">
        <MarkCard
          title={text.age.title}
          summary={text.age.summary}
          diagram={<AgeDiagram text={text.age.diagram} />}
          example={
            <Badge tone="warning">
              {formatMessage({ template: table.ageYearsMonths, values: { years: 1, months: 4 } })}
            </Badge>
          }
          details={[text.age.body]}
          labels={labels}
        />
        <MarkCard
          title={text.turnover.title}
          summary={text.turnover.summary}
          diagram={<TurnoverDiagram kind="price" locale={locale} text={text.turnover.diagram} />}
          example={turnoverBadges({ table, locale })}
          details={[text.turnover.body, text.turnover.term, text.turnover.limits]}
          detailsFigure={
            <TurnoverDiagram kind="term" locale={locale} text={text.turnover.diagram} />
          }
          labels={labels}
        />
        <MarkCard
          title={text.tenders.title}
          summary={text.tenders.summary}
          diagram={<TendersDiagram text={text.tenders.diagram} />}
          example={<Badge tone="warning">{table.oneTender}</Badge>}
          details={[text.tenders.body, text.tenders.panel]}
          labels={labels}
        />
        <MarkCard
          title={text.procedure.title}
          summary={text.procedure.summary}
          diagram={
            <ProcedureDiagram
              text={text.procedure.diagram}
              shown={{ direct: table.procedureDirect, unstated: table.procedureUnstated }}
            />
          }
          details={[text.procedure.body, text.procedure.unstated]}
          labels={labels}
        />
      </Grid>
    </Stack>
  );
};
