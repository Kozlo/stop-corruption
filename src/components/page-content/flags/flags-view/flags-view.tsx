import type { ReactNode } from 'react';
import { Alert, Link, Page, Section, Stack, Steps } from '@nativefirst/ui';
import { ViewCards } from './components/view-cards';
import { REPORT_URLS } from '@/constants/app';
import type { AwardViewId } from '@/types/award-view';
import type { Dictionary } from '@/lib/i18n/dictionary';

const STEPS = ['read', 'ask', 'report'] as const;

/**
 * The page "Where to look": a warning that a view is a question, the ready-made
 * views as cards (each with its button from `actions`: the page passes them in, so
 * that their counts can load behind a boundary while the rest is drawn), and the
 * steps from a contract to someone who can act, with the two places to report.
 */
export const FlagsView = ({
  text,
  externalLabel,
  actions,
}: {
  text: Dictionary['views'];
  externalLabel: string;
  actions: Record<AwardViewId, ReactNode>;
}) => (
  <Page title={text.title} description={text.description} gap="2xl">
    <Alert tone="warning" role="note">
      {text.question}
    </Alert>
    <Section title={text.viewsTitle} headingLevel={2}>
      <ViewCards actions={actions} text={text} />
    </Section>
    <Section title={text.next.title} headingLevel={2} description={text.next.lead}>
      <Steps
        variant="rule"
        headingLevel={3}
        items={STEPS.map((key) => ({
          key,
          title: text.next.steps[key].title,
          description: text.next.steps[key].body,
        }))}
      />
      <Stack direction="row" gap="lg" wrap>
        <Link href={REPORT_URLS.knab} external externalLabel={externalLabel} underline="always">
          {text.next.knab}
        </Link>
        <Link
          href={REPORT_URLS.competition}
          external
          externalLabel={externalLabel}
          underline="always"
        >
          {text.next.competition}
        </Link>
      </Stack>
    </Section>
  </Page>
);
