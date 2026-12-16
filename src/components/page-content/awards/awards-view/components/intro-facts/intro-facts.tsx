import NextLink from 'next/link';
import { Alert, Badge, Link, Stack, Text } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { formatDate } from '@/utils/format-date';
import { formatMessage } from '@/utils/format-message';
import { isStale } from '@/utils/data-freshness';

type IntroText = Pick<Dictionary['awards'], 'freshness' | 'intro'>;

/** How fresh the data is: a quiet line when it is current, a warning in words when it is not. */
const freshness = ({
  day,
  today,
  locale,
  text,
}: {
  day: string | null;
  today: string;
  locale: string;
  text: IntroText;
}) => {
  if (day === null) return <Alert tone="warning">{text.freshness.none}</Alert>;
  const date = formatDate({ day, locale });
  if (isStale({ day, today })) {
    return (
      <Alert tone="warning">
        {formatMessage({ template: text.freshness.stale, values: { date } })}
      </Alert>
    );
  }
  return (
    <Stack direction="row" gap="sm" align="center" as="span">
      <Badge tone="success">{text.intro.updated}</Badge>
      <Text as="span" size="sm" tone="secondary">
        {formatMessage({ template: text.freshness.current, values: { date } })}
      </Text>
    </Stack>
  );
};

/**
 * One line of facts under the page's title, in place of the paragraphs that stood there: how
 * fresh the data is, what part of it is incomplete (the rest is on the page that says how to read
 * it), and the way to that page. The two links are in the line's own small text, alike, a dot
 * between them: a larger second link beside a smaller first read as two sizes of one thing. A
 * stale or missing import is a warning above the line.
 */
export const IntroFacts = ({
  day,
  today,
  locale,
  text,
  aboutHref,
}: {
  /** The last day whose notices are in, yyyy-mm-dd; null when nothing is imported. */
  day: string | null;
  today: string;
  locale: string;
  text: IntroText;
  aboutHref: string;
}) => (
  <Stack direction="row" gap="lg" align="center" wrap>
    {freshness({ day, today, locale, text })}
    <Text as="span" size="sm" tone="secondary">
      {text.intro.coverage}{' '}
      <Link as={NextLink} href={`${aboutHref}#missing`} underline="always">
        {text.intro.coverageLink}
      </Link>
      {' · '}
      <Link as={NextLink} href={aboutHref} underline="always">
        {text.intro.howToRead}
      </Link>
    </Text>
  </Stack>
);
