import type { ReactNode } from 'react';
import { Accordion, Section, Stack, Text } from '@nativefirst/ui';

/**
 * One mark of the list, as a card: what it means in a sentence, a picture of it with made-up
 * figures, the badge as the list draws it, and the long text behind "The details", folded so the
 * page can be skimmed and nothing of the full explanation is lost.
 */
export const MarkCard = ({
  title,
  summary,
  diagram,
  example,
  details,
  labels,
}: {
  title: string;
  summary: string;
  diagram: ReactNode;
  /** The badge or the words the list shows for this mark. */
  example: ReactNode;
  /** The paragraphs of the full explanation. */
  details: string[];
  labels: { inList: string; details: string };
}) => (
  <Section title={title} headingLevel={3} headingSize="sm" surface="card">
    <Text>{summary}</Text>
    {diagram}
    <Stack direction="row" gap="sm" align="center" wrap>
      <Text as="span" size="sm" tone="secondary">
        {labels.inList}
      </Text>
      {example}
    </Stack>
    <Accordion title={labels.details} headingLevel={4} variant="divided">
      <Stack gap="sm">
        {details.map((paragraph) => (
          <Text key={paragraph}>{paragraph}</Text>
        ))}
      </Stack>
    </Accordion>
  </Section>
);
