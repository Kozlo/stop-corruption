import type { ReactNode } from 'react';
import { Accordion, Section, Stack, Text } from '@nativefirst/ui';

/**
 * One mark of the list, as a card: what it means in a sentence, a picture of it with made-up
 * figures, the badge as the list draws it (left out when the picture already shows what the list
 * writes), and the long text behind "The details", folded so the page can be skimmed and nothing
 * of the full explanation is lost.
 */
export const MarkCard = ({
  title,
  summary,
  diagram,
  example,
  details,
  detailsFigure,
  labels,
}: {
  title: string;
  summary: string;
  diagram: ReactNode;
  /** The badge the list shows for this mark; none when the picture already shows it. */
  example?: ReactNode;
  /** The paragraphs of the full explanation. */
  details: string[];
  /** A second picture that belongs with the full explanation, drawn after its first paragraph. */
  detailsFigure?: ReactNode;
  labels: { inList: string; details: string };
}) => (
  <Section title={title} headingLevel={3} headingSize="sm" surface="card">
    <Text>{summary}</Text>
    {diagram}
    {example === undefined ? null : (
      <Stack direction="row" gap="sm" align="center" wrap>
        <Text as="span" size="sm" tone="secondary">
          {labels.inList}
        </Text>
        {example}
      </Stack>
    )}
    <Accordion title={labels.details} headingLevel={4} variant="divided">
      <Stack gap="sm">
        {details.map((paragraph, index) => (
          <Stack gap="sm" key={paragraph}>
            <Text>{paragraph}</Text>
            {index === 0 ? detailsFigure : null}
          </Stack>
        ))}
      </Stack>
    </Accordion>
  </Section>
);
