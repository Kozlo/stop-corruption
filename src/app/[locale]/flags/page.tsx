import { Suspense } from 'react';
import type { Metadata } from 'next';
import { connection } from 'next/server';
import { notFound } from 'next/navigation';
import { Link, Stack } from '@nativefirst/ui';
import { FlagsView, ViewButton } from '@/components/page-content/flags/flags-view';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale, type Locale } from '@/lib/i18n/locales';
import { exportHref, viewHref } from '@/lib/awards-query';
import { buildPageMetadata } from '@/lib/page-metadata';
import { getViewCounts } from '@/services/award-views';
import type { AwardViewId } from '@/types/award-view';
import { viewQuery } from '@/utils/award-view';
import { listPath } from '@/utils/list-href';

export const generateMetadata = async ({
  params,
}: PageProps<'/[locale]/flags'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { views } = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: '/flags',
    title: views.metaTitle,
    description: views.description,
  });
};

interface ButtonArgs {
  id: AwardViewId;
  locale: Locale;
  text: Dictionary['views'];
}

interface ActionArgs extends ButtonArgs {
  feedLabel: string;
}

/**
 * One view's button with its count. The counts are the database's: read at
 * request time (`connection()`), so the build never asks the database, and
 * kept until the daily import (`getViewCounts`: one request for all of them).
 */
const countedButton = async ({ id, locale, text }: ButtonArgs) => {
  await connection();
  const counts = await getViewCounts();
  return (
    <ViewButton
      count={counts[id]}
      href={viewHref({ basePath: listPath({ locale }), id })}
      locale={locale}
      text={text}
    />
  );
};

/**
 * The button with no number while the count loads, then with it; beside it the
 * view's feed, for following its new contracts in a feed reader.
 */
const action = ({ id, locale, text, feedLabel }: ActionArgs) => (
  <Stack direction="row" gap="md" align="center" wrap>
    <Suspense
      fallback={
        <ViewButton
          count={null}
          href={viewHref({ basePath: listPath({ locale }), id })}
          locale={locale}
          text={text}
        />
      }
    >
      {countedButton({ id, locale, text })}
    </Suspense>
    <Link
      href={exportHref({ kind: 'feed', query: viewQuery({ id }), locale })}
      type="application/atom+xml"
      underline="always"
    >
      {feedLabel}
    </Link>
  </Stack>
);

// Cache Components: the text and every card are the prerendered shell; only the numbers on the
// buttons stream in behind their boundaries.
export default async function FlagsPage({ params }: PageProps<'/[locale]/flags'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { views, frame, download } = await getDictionary(locale);
  const actions = Object.fromEntries(
    AWARD_VIEW_IDS.map((id) => [id, action({ id, locale, text: views, feedLabel: download.feed })])
  ) as Record<AwardViewId, ReturnType<typeof action>>;
  return <FlagsView text={views} externalLabel={frame.externalLabel} actions={actions} />;
}
