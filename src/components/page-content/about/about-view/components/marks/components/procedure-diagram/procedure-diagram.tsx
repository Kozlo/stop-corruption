import { DescriptionList, Text } from '@nativefirst/ui';

/**
 * The three kinds of procedure beside what the list shows under the number of tenders for each:
 * nothing for a competition, and the same quiet words the table uses for the other two.
 */
export const ProcedureDiagram = ({
  text,
  shown,
}: {
  text: { competition: string; competitionShows: string; direct: string; unstated: string };
  /** The table's own words: `procedureDirect` and `procedureUnstated`. */
  shown: { direct: string; unstated: string };
}) => (
  <DescriptionList
    layout="rows"
    divided
    items={[
      {
        key: 'competition',
        term: text.competition,
        description: (
          <Text as="span" size="sm" tone="secondary">
            {text.competitionShows}
          </Text>
        ),
      },
      {
        key: 'direct',
        term: text.direct,
        description: (
          <Text as="span" size="sm" tone="secondary">
            {shown.direct}
          </Text>
        ),
      },
      {
        key: 'unstated',
        term: text.unstated,
        description: (
          <Text as="span" size="sm" tone="secondary">
            {shown.unstated}
          </Text>
        ),
      },
    ]}
  />
);
