import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ItemsView } from '@/components/page-content/items/items-view';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { isLocale } from '@/lib/i18n/locales';
import { buildPageMetadata } from '@/lib/page-metadata';
import { parseItemsQuery } from '@/lib/items-query';
import { listItems } from '@/services/items';

export const generateMetadata = async ({
  params,
}: PageProps<'/[locale]/items'>): Promise<Metadata> => {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { items } = await getDictionary(locale);
  return buildPageMetadata({
    locale,
    path: '/items',
    title: items.metaTitle,
    description: items.description,
  });
};

export default async function ItemsPage({ params, searchParams }: PageProps<'/[locale]/items'>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const [{ items }, raw] = await Promise.all([getDictionary(locale), searchParams]);
  const query = parseItemsQuery(raw);
  return <ItemsView locale={locale} text={items} query={query} result={listItems({ query })} />;
}
