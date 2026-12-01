import 'server-only';
import { ITEMS_PAGE_SIZE } from '@/constants/items';
import type { Item, ItemCategory, ItemSort, ItemsPage, ItemsQuery } from '@/types/item';

const BASES: Array<{ name: string; category: ItemCategory; price: number }> = [
  { name: 'Standing desk', category: 'furniture', price: 329 },
  { name: 'Ergonomic chair', category: 'furniture', price: 259 },
  { name: 'Storage cart', category: 'furniture', price: 79 },
  { name: 'Bookshelf', category: 'furniture', price: 119 },
  { name: 'Footrest', category: 'furniture', price: 35 },
  { name: 'Side table', category: 'furniture', price: 64 },
  { name: 'Desk lamp', category: 'lighting', price: 42 },
  { name: 'Floor lamp', category: 'lighting', price: 88 },
  { name: 'Webcam light', category: 'lighting', price: 29 },
  { name: 'Reading light', category: 'lighting', price: 24 },
  { name: 'Monitor light bar', category: 'lighting', price: 54 },
  { name: 'Night light', category: 'lighting', price: 15 },
  { name: 'Monitor arm', category: 'accessories', price: 99 },
  { name: 'Cable tray', category: 'accessories', price: 22 },
  { name: 'Notebook stand', category: 'accessories', price: 39 },
  { name: 'Wireless keyboard', category: 'accessories', price: 69 },
  { name: 'Document holder', category: 'accessories', price: 18 },
  { name: 'Desk mat', category: 'accessories', price: 27 },
  { name: 'Headphone hook', category: 'accessories', price: 9 },
  { name: 'Power strip', category: 'accessories', price: 33 },
];

const VARIANTS = [
  { label: 'Compact', factor: 0.85 },
  { label: 'Classic', factor: 1 },
  { label: 'Pro', factor: 1.35 },
];

/** The stand-in data: 60 items. A real app reads them from a database, here. */
const ITEMS: Item[] = BASES.flatMap(({ name, category, price }, index) =>
  VARIANTS.map(({ label, factor }, variant) => ({
    id: String(index * VARIANTS.length + variant + 1),
    name: `${name} ${label}`,
    category,
    price: Math.round(price * factor),
  }))
);

const SORTERS: Record<ItemSort, (first: Item, second: Item) => number> = {
  'name-asc': (first, second) => first.name.localeCompare(second.name),
  'name-desc': (first, second) => second.name.localeCompare(first.name),
  'price-asc': (first, second) =>
    first.price - second.price || first.name.localeCompare(second.name),
  'price-desc': (first, second) =>
    second.price - first.price || first.name.localeCompare(second.name),
};

const matches = ({ item, query }: { item: Item; query: ItemsQuery }): boolean =>
  item.name.toLowerCase().includes(query.q.toLowerCase()) &&
  (query.category === '' || item.category === query.category) &&
  (query.min === undefined || item.price >= query.min) &&
  (query.max === undefined || item.price <= query.max);

/** The page of items a query asks for; a page past the end gives the last one. */
export const listItems = ({ query }: { query: ItemsQuery }): ItemsPage => {
  const found = ITEMS.filter((item) => matches({ item, query })).sort(SORTERS[query.sort]);
  const pageCount = Math.max(1, Math.ceil(found.length / ITEMS_PAGE_SIZE));
  const page = Math.min(query.page, pageCount);
  const start = (page - 1) * ITEMS_PAGE_SIZE;
  return {
    items: found.slice(start, start + ITEMS_PAGE_SIZE),
    total: found.length,
    page,
    pageCount,
  };
};
