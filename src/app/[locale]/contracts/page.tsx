import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AwardsList } from '@/app/[locale]/contracts/awards-list';
import { LIST_PATH } from '@/constants/app';
import { parseAwardsQuery } from '@/lib/awards-query';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';

// The metadata is the list's own for every address, and reads no `searchParams`: reading them
// here takes the title and the description out of the prerendered shell. The address of one
// winner or one buyer is answered by `of/page.tsx`, which has their name in its title.
export const generateMetadata = async ({
  params,
}: PageProps<'/[locale]/contracts'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { awards } = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: LIST_PATH,
    title: awards.metaTitle,
    description: awards.description,
  });
};

// Cache Components: the shell of this page (the layout and the skeleton of
// `loading.tsx`, which is the `Suspense` boundary) is prerendered at build time.
// `searchParams` is read below that boundary, so the list is made per request, from
// `getAwardsPage` (cached per query), and the build never asks the database.
export default async function ContractsPage({
  params,
  searchParams,
}: PageProps<'/[locale]/contracts'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <AwardsList locale={locale} query={parseAwardsQuery(await searchParams)} />;
}
