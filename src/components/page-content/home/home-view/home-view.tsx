import type { ReactNode } from 'react';
import { Band, Button, CallToAction, Feature, Grid, Hero, Section, Steps } from '@nativefirst/ui';
import { HomeIcon } from './components/home-icon';
import { HomeSearch } from './components/home-search';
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

/**
 * A row of features, each with its icon. Each one rises into view as it is scrolled to
 * (`sc-reveal`, CSS only); the cards of "why" also lift a little under the pointer (`sc-lift`).
 */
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
        className={variant === 'card' ? 'sc-reveal sc-lift' : 'sc-reveal sc-lift-icon'}
      >
        {text.body}
      </Feature>
    ))}
  </Grid>
);

interface BandArgs {
  locale: string;
  text: Dictionary['home'];
  /** The header's names of the other two pages, for the buttons that lead to them. */
  nav: Pick<Dictionary['frame'], 'views' | 'about'>;
}

const heroBand = ({
  locale,
  text,
  nav,
  table,
}: BandArgs & { table: Dictionary['awards']['table'] }) => (
  <Band size="lg" padding="2xl">
    <Hero
      title={text.hero.title}
      eyebrow={text.hero.eyebrow}
      description={text.hero.lead}
      displaySize="xl"
      align="start"
      className="sc-enter"
      // The page's own entrance (globals.css): with the package's as well, the parts would move twice.
      enter={false}
      decoration={<span className="sc-hero-dots" />}
      actions={
        <>
          <HomeSearch action={listPath({ locale })} text={text.hero.search} />
          <Button href={listPath({ locale })} variant="secondary" size="lg">
            {text.hero.primary}
          </Button>
          <Button href={`/${locale}/flags`} variant="secondary" size="lg">
            {nav.views}
          </Button>
        </>
      }
      media={<SampleContract text={text.sample} table={table} />}
    >
      {text.hero.note}
    </Hero>
  </Band>
);

/** A landing section: a display heading, an optional lead, and what goes under them. */
const sectionBand = ({
  tone,
  title,
  lead,
  children,
}: {
  tone: 'plain' | 'subtle';
  title: string;
  lead?: string;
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
    columns: { xs: 1, sm: 2, md: 4 },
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
    ],
  });

const closingBand = ({ locale, text, nav }: BandArgs) => (
  <Band size="lg" padding="2xl">
    <CallToAction
      variant="ink"
      headingLevel={2}
      title={text.closing.title}
      description={text.closing.lead}
      className="sc-reveal"
      decoration={<span className="sc-hero-dots sc-hero-dots--panel" />}
      actions={
        <>
          <Button href={listPath({ locale })}>{text.closing.primary}</Button>
          <Button href={`/${locale}/about`} variant="secondary">
            {nav.about}
          </Button>
        </>
      }
    />
  </Band>
);

/**
 * The home page: what the site is and why it was made, in as few words as will do. A hero with
 * a made-up contract beside it, the list's figures today, why the site exists, how the list is
 * made, what a visitor can do with it, and a closing panel that leads to the list. The figures
 * stream in (`figures`); everything else is static. The motion is CSS (`globals.css`, "home
 * page"): none for a visitor who asks for less, and the page reads the same without it.
 */
export const HomeView = ({
  locale,
  text,
  nav,
  table,
  figures,
}: BandArgs & {
  /** The list's words for its marks, for the example contract. */
  table: Dictionary['awards']['table'];
  /** The row of figures, streamed in by the page. */
  figures: ReactNode;
}) => (
  <>
    {heroBand({ locale, text, nav, table })}
    <Band tone="subtle" size="lg" padding="xl" className="sc-figures">
      <section aria-label={text.figures.label} className="sc-reveal">
        {figures}
      </section>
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
      children: (
        <Steps
          variant="rule"
          headingLevel={3}
          className="sc-reveal"
          items={(['read', 'join', 'mark'] as const).map((key) => ({
            key,
            title: text.how.steps[key].title,
            description: text.how.steps[key].body,
          }))}
        />
      ),
    })}
    {sectionBand({
      tone: 'plain',
      title: text.uses.title,
      children: usesGrid({ text: text.uses }),
    })}
    {closingBand({ locale, text, nav })}
  </>
);
