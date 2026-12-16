import type { ReactNode } from 'react';
import {
  Band,
  Button,
  CallToAction,
  Feature,
  Grid,
  Hero,
  Section,
  Stack,
  Steps,
} from '@nativefirst/ui';
import { HomeIcon } from './components/home-icon';
import { SampleContract } from './components/sample-contract';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { HomeIconName } from '@/types/home';
import { formatMessage } from '@/utils/format-message';
import { listPath } from '@/utils/list-href';

interface FeatureText {
  title: string;
  body: string;
}

/** A row of features, each with its icon: the cards of "why" and the plain tiles of the rest. */
const features = ({
  items,
  variant,
  columns,
}: {
  items: Array<{ key: HomeIconName; text: FeatureText }>;
  variant: 'card' | 'plain';
  columns: { xs: number; sm?: number; md: number };
}) => (
  <Grid columns={columns} gap="xl">
    {items.map(({ key, text }) => (
      <Feature
        key={key}
        title={text.title}
        headingLevel={3}
        variant={variant}
        icon={<HomeIcon name={key} />}
      >
        {text.body}
      </Feature>
    ))}
  </Grid>
);

interface BandArgs {
  locale: string;
  text: Dictionary['home'];
}

const heroBand = ({ locale, text, table }: BandArgs & { table: Dictionary['awards']['table'] }) => (
  <Band size="lg" padding="2xl">
    <Hero
      title={text.hero.title}
      eyebrow={text.hero.eyebrow}
      description={text.hero.lead}
      displaySize="xl"
      align="start"
      decoration={<span className="sc-hero-dots" />}
      actions={
        <>
          <Button href={listPath({ locale })} size="lg">
            {text.hero.primary}
          </Button>
          <Button href={`/${locale}/flags`} variant="secondary" size="lg">
            {text.hero.secondary}
          </Button>
        </>
      }
      media={<SampleContract text={text.sample} table={table} />}
    >
      {text.hero.note}
    </Hero>
  </Band>
);

/** A landing section: a display heading, its lead, and what goes under them. */
const sectionBand = ({
  tone,
  title,
  lead,
  children,
}: {
  tone: 'plain' | 'subtle';
  title: string;
  lead: string;
  children: ReactNode;
}) => (
  <Band tone={tone} size="lg" padding="2xl">
    <Section title={title} headingLevel={2} headingSize="display" description={lead}>
      {children}
    </Section>
  </Band>
);

const usesGrid = ({ text }: { text: Dictionary['home']['uses'] }) =>
  features({
    variant: 'plain',
    columns: { xs: 1, sm: 2, md: 3 },
    items: [
      { key: 'search', text: text.search },
      { key: 'company', text: text.company },
      { key: 'follow', text: text.follow },
      {
        key: 'views',
        text: {
          title: text.views.title,
          body: formatMessage({
            template: text.views.body,
            values: { count: AWARD_VIEW_IDS.length },
          }),
        },
      },
      { key: 'export', text: text.export },
      { key: 'explained', text: text.explained },
    ],
  });

const closingBand = ({ locale, text }: BandArgs) => (
  <Band size="lg" padding="2xl">
    <CallToAction
      variant="ink"
      headingLevel={2}
      title={text.closing.title}
      description={text.closing.lead}
      decoration={<span className="sc-hero-dots sc-hero-dots--panel" />}
      actions={
        <>
          <Button href={listPath({ locale })}>{text.closing.primary}</Button>
          <Button href={`/${locale}/about`} variant="secondary">
            {text.closing.secondary}
          </Button>
        </>
      }
    />
  </Band>
);

/**
 * The home page: what the site is and why it was made, for a visitor who arrives with no
 * question yet. A hero with a made-up contract beside it, the list's figures today, why the site
 * exists, how the list is made, what a visitor can do with it, what a mark is not, and a closing
 * panel that leads to the list. The figures stream in (`figures`); everything else is static.
 */
export const HomeView = ({
  locale,
  text,
  table,
  steps,
  figures,
}: {
  locale: string;
  text: Dictionary['home'];
  /** The list's words for its marks, for the example contract. */
  table: Dictionary['awards']['table'];
  /** How the list is made, in the words of the page that explains it. */
  steps: Dictionary['about']['steps'];
  /** The row of figures, streamed in by the page. */
  figures: ReactNode;
}) => (
  <>
    {heroBand({ locale, text, table })}
    <Band tone="subtle" size="lg" padding="xl" className="sc-figures">
      <Stack as="section" aria-label={text.figures.label}>
        {figures}
      </Stack>
    </Band>
    {sectionBand({
      tone: 'plain',
      title: text.why.title,
      lead: text.why.lead,
      children: features({
        variant: 'card',
        columns: { xs: 1, md: 3 },
        items: [
          { key: 'apart', text: text.why.apart },
          { key: 'pattern', text: text.why.pattern },
          { key: 'again', text: text.why.again },
        ],
      }),
    })}
    {sectionBand({
      tone: 'subtle',
      title: text.how.title,
      lead: text.how.lead,
      children: (
        <Steps
          variant="rule"
          headingLevel={3}
          items={(['notices', 'register', 'marks'] as const).map((key) => ({
            key,
            title: steps[key].title,
            description: steps[key].body,
          }))}
        />
      ),
    })}
    {sectionBand({
      tone: 'plain',
      title: text.uses.title,
      lead: text.uses.lead,
      children: usesGrid({ text: text.uses }),
    })}
    {sectionBand({
      tone: 'subtle',
      title: text.principles.title,
      lead: text.principles.lead,
      children: features({
        variant: 'plain',
        columns: { xs: 1, md: 3 },
        items: [
          { key: 'verdict', text: text.principles.verdict },
          { key: 'persons', text: text.principles.persons },
          { key: 'open', text: text.principles.open },
        ],
      }),
    })}
    {closingBand({ locale, text })}
  </>
);
