import type { ITEM_CATEGORIES, ITEM_SORTS } from '@/constants/items';

export type ItemCategory = (typeof ITEM_CATEGORIES)[number];

export type ItemSort = (typeof ITEM_SORTS)[number];

export interface Item {
  id: string;
  name: string;
  category: ItemCategory;
  /** In euros. */
  price: number;
}

/** What the list's URL says, after it has been checked: every field has a usable value. */
export interface ItemsQuery {
  q: string;
  category: ItemCategory | '';
  sort: ItemSort;
  min?: number | undefined;
  max?: number | undefined;
  page: number;
}

export interface ItemsPage {
  items: Item[];
  total: number;
  page: number;
  pageCount: number;
}
