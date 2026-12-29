import type { ReactNode } from 'react';
import NextLink from 'next/link';
import { ArticlePage, Heading, Link, Prose, Stack, Text } from '@nativefirst/ui';
import { CoverageTimeline } from './components/coverage-timeline';
import { Marks } from './components/marks';
import { CONTACT_EMAIL, CONTACT_ID, REPO_URL, SOURCE_URLS } from '@/constants/app';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { formatMessage } from '@/utils/format-message';
import { listPath } from '@/utils/list-href';

/** The ids of the page's sections, for the table of contents and for links from the list (`#missing`). */
const IDS = {
  what: 'what',
  marks: 'marks',
  missing: 'missing',
  sources: 'sources',
  contact: CONTACT_ID,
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
      { label: text.sources.cpv, href: SOURCE_URLS.cpv },
      { label: text.sources.repo, href: REPO_URL },
    ].map(({ label, href }) => (
      <Stack as="li" key={href}>
        <Link href={href} external externalLabel={externalLabel} underline="always">
          {label}
        </Link>
      </Stack>
    ))}
  </Stack>
);

/** Who runs the site, and the two ways to write: an email, or a report where the code is. */
const contact = ({ text, externalLabel }: { text: Dictionary['about']; externalLabel: string }) => (
  <>
    <Text>{text.contact.body}</Text>
    <Stack gap="xs" align="start">
      <Link href={`mailto:${CONTACT_EMAIL}`} underline="always">
        {formatMessage({ template: text.contact.email, values: { address: CONTACT_EMAIL } })}
      </Link>
      <Link href={`${REPO_URL}/issues`} external externalLabel={externalLabel} underline="always">
        {text.sources.issues}
      </Link>
    </Stack>
  </>
);

const MISSING = ['kinds', 'before', 'bidders', 'people', 'reports'] as const;

/**
 * The page that says where each figure comes from and what each mark does and does not mean,
 * kept short enough to skim: what the list is in two sentences (the three steps of how it is made
 * are on the home page), the marks (the warning that a
 * mark is a question first, then each mark as a card with a picture and its badge, the full text
 * folded under it), what is missing as a timeline and a short list, the sources, and who runs the
 * site with the address to write to. A table of
 * contents stays beside the text on a wide screen.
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
      { id: IDS.marks, label: text.marks.title },
      { id: IDS.missing, label: text.missing.title },
      { id: IDS.sources, label: text.sources.title },
      { id: IDS.contact, label: text.contact.title },
    ]}
  >
    <Stack gap="2xl">
      {part({
        id: IDS.what,
        title: text.what.title,
        children: (
          <>
            <Text>{text.what.body}</Text>
            <Text tone="secondary">{text.what.links}</Text>
            <Text tone="secondary">{text.what.titles}</Text>
            <Text tone="secondary">{text.what.bought}</Text>
          </>
        ),
      })}
      {part({
        id: IDS.marks,
        title: text.marks.title,
        children: <Marks text={text.marks} warning={text.mark} table={table} locale={locale} />,
      })}
      {part({
        id: IDS.missing,
        title: text.missing.title,
        children: (
          <>
            <CoverageTimeline text={text.missing.timeline} />
            <Prose>
              <p>{text.missing.lead}</p>
              <ul>
                {MISSING.map((key) => (
                  <li key={key}>{text.missing.items[key]}</li>
                ))}
              </ul>
            </Prose>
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
          </>
        ),
      })}
      {part({
        id: IDS.contact,
        title: text.contact.title,
        children: contact({ text, externalLabel }),
      })}
      <Link as={NextLink} href={listPath({ locale })}>
        {text.back}
      </Link>
    </Stack>
  </ArticlePage>
);
