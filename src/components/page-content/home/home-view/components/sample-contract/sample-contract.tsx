import type { CSSProperties } from 'react';
import { Badge, Card, DescriptionList, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { formatMessage } from '@/utils/format-message';

/** How many months old the made-up winner was on the day of the made-up decision. */
const SAMPLE_AGE_MONTHS = 7;

/** A figure and its mark. The marks appear one after another (`sc-mark`, in order `index`). */
const figure = ({ value, mark, index }: { value: string; mark: string; index: number }) => (
  <Stack direction="row" gap="sm" align="center" wrap>
    <Text as="span" weight="semibold">
      {value}
    </Text>
    <Badge tone="warning" className="sc-mark" style={{ '--sc-i': index } as CSSProperties}>
      {mark}
    </Badge>
  </Stack>
);

/**
 * One made-up contract as the list shows it, beside the home page's title: the winner and the
 * buyer, then the price, the bidders and the winner's registration, each with the mark the list
 * gives it, in the list's own words. The caption says that it is an example and made up.
 */
export const SampleContract = ({
  text,
  table,
}: {
  text: Dictionary['home']['sample'];
  /** The list's words for its marks, so the badges here are the badges there. */
  table: Dictionary['awards']['table'];
}) => (
  <figure className="sc-figure sc-sample">
    <Card variant="elevated" padding="xl">
      <Stack gap="lg">
        <Stack direction="row" gap="sm" justify="space-between" align="baseline" wrap>
          <Text as="span" size="sm" weight="medium" tone="secondary">
            {text.kicker}
          </Text>
          <Text as="span" size="sm" tone="secondary">
            {text.date}
          </Text>
        </Stack>
        <Stack gap="2xs">
          <Text as="span" size="lg" weight="semibold">
            {text.winner}
          </Text>
          <Text as="span" size="sm" tone="secondary">
            {text.buyer}
          </Text>
        </Stack>
        <DescriptionList
          layout="rows"
          divided
          items={[
            {
              key: 'price',
              term: text.price,
              description: figure({ value: text.priceValue, mark: table.atLimit, index: 0 }),
            },
            {
              key: 'bidders',
              term: text.bidders,
              description: figure({ value: '1', mark: table.oneTender, index: 1 }),
            },
            {
              key: 'registered',
              term: text.registered,
              description: figure({
                value: text.registeredValue,
                mark: formatMessage({
                  template: table.ageMonths,
                  values: { months: SAMPLE_AGE_MONTHS },
                }),
                index: 2,
              }),
            },
          ]}
        />
        <Text size="sm" tone="secondary">
          {text.note}
        </Text>
      </Stack>
    </Card>
    <figcaption>
      <Text as="span" size="sm" tone="secondary">
        {text.label}
      </Text>
    </figcaption>
  </figure>
);
