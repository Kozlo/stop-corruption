import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { Alert, ArticlePage, Heading, Link, Stack, Steps, Text } from '@nativefirst/ui';
import { CoverageTimeline } from './components/coverage-timeline';
import { Marks } from './components/marks';
import { REPO_URL, SOURCE_URLS } from '@/constants/app';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { listPath } from '@/utils/list-href';

/** The ids of the page's sections, for the table of contents and for links from the list (`#missing`). */
const IDS = {
  what: 'what',
  mark: 'not-a-verdict',
  marks: 'marks',
  missing: 'missing',
  sources: 'sources',
} as const;

const part = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <Stack gap="md" as="section">
    <Heading level={2} size="md" id={id}>
      {title}
    </Heading>
    {children}
  </Stack>
);

const sourceLinks = ({
  text,
  externalLabel,
}: {
  text: Dictionary['about'];
  externalLabel: string;
}) => (
  <Stack gap="xs" as="ul">
    {[
      { label: text.sources.iub, href: SOURCE_URLS.iub },
      { label: text.sources.register, href: SOURCE_URLS.register },
      { label: text.sources.repo, href: REPO_URL },
      { label: text.sources.issues, href: `${REPO_URL}/issues` },
    ].map(({ label, href }) => (
      <Stack as="li" key={href}>
        <Link href={href} external externalLabel={externalLabel} underline="always">
          {label}
        </Link>
      </Stack>
    ))}
  </Stack>
);

/**
 * The page that says where each figure comes from and what each mark does and does not mean:
 * how the list is made as three steps, the warning that a mark is a question, each mark as a card
 * with a picture and its badge (the full text folded under it), what is missing as a timeline,
 * and the sources. A table of contents stays beside the text on a wide screen.
 */
export const AboutView = ({
  text,
  table,
  locale,
  externalLabel,
}: {
  text: Dictionary['about'];
  /** The list's own words for its marks, so the badges here match the list. */
  table: Dictionary['awards']['table'];
  locale: string;
  externalLabel: string;
}) => (
  <ArticlePage
    title={text.title}
    description={text.description}
    prose={false}
    tocLabel={text.toc}
    toc={[
      { id: IDS.what, label: text.what.title },
      { id: IDS.mark, label: text.mark.title },
      { id: IDS.marks, label: text.marks.title },
      { id: IDS.missing, label: text.missing.title },
      { id: IDS.sources, label: text.sources.title },
    ]}
  >
    <Stack gap="2xl">
      {part({
        id: IDS.what,
        title: text.what.title,
        children: (
          <>
            <Text>{text.what.body}</Text>
            <Steps
              variant="rule"
              headingLevel={3}
              items={(['notices', 'register', 'marks'] as const).map((key) => ({
                key,
                title: text.steps[key].title,
                description: text.steps[key].body,
              }))}
            />
            <Text>{text.what.links}</Text>
          </>
        ),
      })}
      {part({
        id: IDS.mark,
        title: text.mark.title,
        children: (
          <Alert tone="warning" role="note">
            {text.mark.body}
          </Alert>
        ),
      })}
      {part({
        id: IDS.marks,
        title: text.marks.title,
        children: <Marks text={text.marks} table={table} locale={locale} />,
      })}
      {part({
        id: IDS.missing,
        title: text.missing.title,
        children: (
          <>
            <CoverageTimeline text={text.missing.timeline} />
            <Text>{text.missing.body}</Text>
            <Text>{text.missing.reports}</Text>
          </>
        ),
      })}
      {part({
        id: IDS.sources,
        title: text.sources.title,
        children: (
          <>
            <Text>{text.sources.body}</Text>
            {sourceLinks({ text, externalLabel })}
            <Link as={NextLink} href={listPath({ locale })}>
              {text.back}
            </Link>
          </>
        ),
      })}
    </Stack>
  </ArticlePage>
);
