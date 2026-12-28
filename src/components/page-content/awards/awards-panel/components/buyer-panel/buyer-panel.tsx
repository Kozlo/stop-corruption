import { Alert, DescriptionList, Section, StatList, Text } from '@nativefirst/ui';
import { TenderShareBar } from './components/tender-share-bar';
import { TopWinners } from './components/top-winners';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { BuyerFacts } from '@/types/award';
import { formatPercent } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';

/**
 * What the list says about one buyer, under the page's title (its name) and above the list of
 * its contracts: how many contracts and how many different winners, and the share of its
 * competitions (not frameworks) that state a number of tenders and state one, as a figure and a
 * bar: the rows the mark is given to, as the Procurement Monitoring Bureau counts them, and the
 * panel says so. Under the note, who won from it most often. A number with no contracts says so and shows nothing else.
 */
export const BuyerPanel = ({
  title,
  facts,
  locale,
  text,
}: {
  /** The card's heading: "At a glance", or the buyer's name beside a company's card. */
  title: string;
  facts: BuyerFacts;
  locale: string;
  text: Dictionary['awards']['panel']['buyer'];
}) => {
  if (facts.contracts === 0) {
    return (
      <Alert tone="info" role="note">
        {formatMessage({ template: text.empty, values: { id: facts.authorityId } })}
      </Alert>
    );
  }
  const counted = facts.withOffers > 0;
  return (
    <Section title={title} headingLevel={2} headingSize="sm" surface="card">
      <StatList
        variant="divided"
        items={[
          {
            key: 'contracts',
            label: text.contracts,
            value: facts.contracts.toLocaleString(locale),
          },
          { key: 'winners', label: text.winners, value: facts.winners.toLocaleString(locale) },
          {
            key: 'oneTender',
            label: text.oneTender,
            value: counted
              ? formatPercent({ share: facts.singleOffer / facts.withOffers, locale })
              : '—',
            description: counted
              ? formatMessage({
                  template: text.oneTenderOf,
                  values: { single: facts.singleOffer, stated: facts.withOffers },
                })
              : text.oneTenderNone,
          },
        ]}
      />
      {counted && (
        <TenderShareBar
          single={facts.singleOffer}
          stated={facts.withOffers}
          singleLabel={formatMessage({
            template: text.keySingle,
            values: { count: facts.singleOffer },
          })}
          restLabel={formatMessage({
            template: text.keyRest,
            values: { count: facts.withOffers - facts.singleOffer },
          })}
        />
      )}
      <DescriptionList
        layout="grid"
        items={[{ key: 'number', term: text.number, description: facts.authorityId }]}
      />
      {/* Also when no competition is counted: the note says what is counted and what is left out. */}
      <Text size="sm" tone="secondary">
        {text.oneTenderNote}
      </Text>
      <TopWinners
        authorityId={facts.authorityId}
        winners={facts.topWinners}
        locale={locale}
        text={text.top}
      />
    </Section>
  );
};
