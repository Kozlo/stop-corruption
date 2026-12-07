import { DescriptionList, Section, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { BuyerFacts } from '@/types/award';
import { formatPercent } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';

/**
 * What the list says about one buyer, above the list of its contracts: the
 * name its latest award states, the number, how many contracts and how many
 * different winners, and the share of its competitions (not frameworks) that
 * state a number of tenders and state one: the rows the mark is given to, as
 * the Procurement Monitoring Bureau counts them, and the panel says so. A number with no contracts says so and shows nothing else.
 */
export const BuyerPanel = ({
  facts,
  locale,
  text,
}: {
  facts: BuyerFacts;
  locale: string;
  text: Dictionary['awards']['panel']['buyer'];
}) => {
  if (facts.contracts === 0) {
    return (
      <Section title={facts.authorityId} headingLevel={2} surface="card">
        <Text>{formatMessage({ template: text.empty, values: { id: facts.authorityId } })}</Text>
      </Section>
    );
  }
  const oneTender =
    facts.withOffers === 0
      ? text.oneTenderNone
      : formatMessage({
          template: text.oneTenderValue,
          values: {
            share: formatPercent({ share: facts.singleOffer / facts.withOffers, locale }),
            single: facts.singleOffer,
            stated: facts.withOffers,
          },
        });
  return (
    <Section title={facts.name ?? facts.authorityId} headingLevel={2} surface="card">
      <DescriptionList
        layout="grid"
        items={[
          { key: 'number', term: text.number, description: facts.authorityId },
          {
            key: 'contracts',
            term: text.contracts,
            description: facts.contracts.toLocaleString(locale),
          },
          { key: 'winners', term: text.winners, description: facts.winners.toLocaleString(locale) },
          { key: 'oneTender', term: text.oneTender, description: oneTender },
        ]}
      />
      {/* Also when no competition is counted: the note says what is counted and what is left out. */}
      <Text size="sm" tone="secondary">
        {text.oneTenderNote}
      </Text>
    </Section>
  );
};
