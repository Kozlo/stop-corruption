import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AwardsList } from '@/app/[locale]/contracts/awards-list';
import { LIST_PATH } from '@/constants/app';
import { parseAwardsQuery } from '@/lib/awards-query';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';
import { getEntityPanels } from '@/services/awards-panels';
import { buildQueryString } from '@/utils/build-query-string';
import { entityHeading } from '@/utils/entity-heading';

// The contracts of one company, one buyer or both. Its address is the list's own with the number
// (`/lv/contracts?winnerId=…`): `src/proxy.ts` sends such an address here. It is a route of its own
// for its title: this one reads `searchParams` in `generateMetadata`, which on the list's page
// would take the title out of the prerendered shell.
export const generateMetadata = async ({
  params,
  searchParams,
}: PageProps<'/[locale]/contracts/of'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ awards, site }, raw] = await Promise.all([getDictionary(locale), searchParams]);
  const { winnerId, authorityId } = parseAwardsQuery(raw);
  const panels = await getEntityPanels({ winnerId, authorityId });
  const heading = entityHeading({ ...panels, text: awards.entity });
  const path = `${LIST_PATH}${buildQueryString({ params: { winnerId, authorityId } })}`;
  const title = heading?.title ?? awards.metaTitle;
  const description = heading?.description ?? awards.description;
  return {
    ...buildPageMetadata({ locale, path, title, description }),
    openGraph: {
      type: 'website',
      siteName: site.name,
      title,
      description,
      url: `/${locale}${path}`,
    },
  };
};

export default async function ContractsOfPage({
  params,
  searchParams,
}: PageProps<'/[locale]/contracts/of'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AwardsList locale={locale} query={parseAwardsQuery(await searchParams)} />;
}
