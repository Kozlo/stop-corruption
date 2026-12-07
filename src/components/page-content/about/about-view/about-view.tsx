import { ArticlePage, Heading, Link, Stack, Text } from '@nativefirst/ui';
import { REPO_URL, SOURCE_URLS } from '@/constants/app';
import type { Dictionary } from '@/lib/i18n/dictionary';

/** The page that says where each figure comes from and what each mark does and does not mean. */
export const AboutView = ({
  text,
  externalLabel,
}: {
  text: Dictionary['about'];
  externalLabel: string;
}) => {
  const links = [
    { label: text.sources.iub, href: SOURCE_URLS.iub },
    { label: text.sources.register, href: SOURCE_URLS.register },
    { label: text.sources.repo, href: REPO_URL },
    { label: text.sources.issues, href: `${REPO_URL}/issues` },
  ];
  return (
    <ArticlePage title={text.title} description={text.description} prose={false}>
      <Stack gap="lg">
        <Stack gap="sm">
          <Heading level={2} size="md">
            {text.what.title}
          </Heading>
          <Text>{text.what.body}</Text>
          <Text>{text.what.links}</Text>
        </Stack>
        <Stack gap="sm">
          <Heading level={2} size="md">
            {text.mark.title}
          </Heading>
          <Text>{text.mark.body}</Text>
        </Stack>
        <Stack gap="md">
          <Heading level={2} size="md">
            {text.marks.title}
          </Heading>
          <Stack gap="xs">
            <Heading level={3} size="sm">
              {text.marks.age.title}
            </Heading>
            <Text>{text.marks.age.body}</Text>
          </Stack>
          <Stack gap="xs">
            <Heading level={3} size="sm">
              {text.marks.turnover.title}
            </Heading>
            <Text>{text.marks.turnover.body}</Text>
            <Text>{text.marks.turnover.term}</Text>
            <Text>{text.marks.turnover.limits}</Text>
          </Stack>
          <Stack gap="xs">
            <Heading level={3} size="sm">
              {text.marks.procedure.title}
            </Heading>
            <Text>{text.marks.procedure.body}</Text>
            <Text>{text.marks.procedure.unstated}</Text>
          </Stack>
          <Stack gap="xs">
            <Heading level={3} size="sm">
              {text.marks.tenders.title}
            </Heading>
            <Text>{text.marks.tenders.body}</Text>
            <Text>{text.marks.tenders.panel}</Text>
          </Stack>
        </Stack>
        <Stack gap="sm">
          <Heading level={2} size="md">
            {text.missing.title}
          </Heading>
          <Text>{text.missing.body}</Text>
          <Text>{text.missing.reports}</Text>
        </Stack>
        <Stack gap="sm">
          <Heading level={2} size="md">
            {text.sources.title}
          </Heading>
          <Text>{text.sources.body}</Text>
          <Stack gap="xs" as="ul">
            {links.map(({ label, href }) => (
              <Stack as="li" key={href}>
                <Link href={href} external externalLabel={externalLabel} underline="always">
                  {label}
                </Link>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </Stack>
    </ArticlePage>
  );
};
