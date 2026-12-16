import type { ReactNode } from 'react';
import { Accordion, Badge, Card, DescriptionList, Heading, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardViewId, ViewStrength } from '@/types/award-view';

type ViewsText = Dictionary['views'];

/** Strong signals in the accent's tint, the weaker ones quieter, so the eye finds the tested ones first. */
const STRENGTH_TONES: Record<ViewStrength, 'accent' | 'info' | 'neutral'> = {
  tested: 'accent',
  mixed: 'info',
  study: 'info',
  pattern: 'info',
  context: 'neutral',
};

/**
 * One ready-made view, as a card that can be linked to (`#id`): its name, how
 * well tested it is, what it finds in one sentence and the way to the list with
 * its filters (`action`). What exactly it shows, why it can matter and why a
 * contract in it may be in order are folded under one heading, so the page can
 * be skimmed and nothing of the full text is lost.
 */
export const ViewCard = ({
  id,
  strength,
  action,
  text,
}: {
  id: AwardViewId;
  strength: ViewStrength;
  action: ReactNode;
  text: ViewsText;
}) => {
  const item = text.items[id];
  return (
    <Card as="article" id={id} padding="lg">
      <Stack gap="md">
        <Stack gap="xs" align="start">
          <Heading level={3} size="sm">
            {item.title}
          </Heading>
          <Badge tone={STRENGTH_TONES[strength]} variant="tint">
            {text.strengths[strength]}
          </Badge>
        </Stack>
        <Text>{item.summary}</Text>
        {action}
        <Accordion title={text.more} headingLevel={4} variant="divided">
          <DescriptionList
            layout="stacked"
            items={[
              { key: 'shows', term: text.shows, description: item.shows },
              { key: 'why', term: text.why, description: item.why },
              { key: 'innocent', term: text.innocent, description: item.innocent },
            ]}
          />
        </Accordion>
      </Stack>
    </Card>
  );
};
