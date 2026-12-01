import { z } from 'zod';
import {
  DEFAULT_ITEM_SORT,
  ITEM_CATEGORIES,
  ITEM_SORTS,
  ITEMS_SEARCH_MAX_LENGTH,
} from '@/constants/items';
import type { ItemsQuery } from '@/types/item';

type SearchParams = Record<string, string | string[] | undefined>;

// Every field falls back to its default on a bad value, so parsing never throws.
const whole = z
  .string()
  .regex(/^\d{1,9}$/)
  .transform(Number)
  .optional()
  .catch(undefined);

const schema = z.object({
  q: z
    .string()
    .trim()
    .transform((text) => text.slice(0, ITEMS_SEARCH_MAX_LENGTH))
    .catch(''),
  category: z.enum(ITEM_CATEGORIES).or(z.literal('')).catch(''),
  sort: z.enum(ITEM_SORTS).catch(DEFAULT_ITEM_SORT),
  min: whole,
  max: whole,
  page: z
    .string()
    .regex(/^[1-9]\d{0,5}$/)
    .transform(Number)
    .catch(1),
});

/** A range written the wrong way round is the range the visitor meant. */
const orderRange = (query: ItemsQuery): ItemsQuery =>
  query.min !== undefined && query.max !== undefined && query.min > query.max
    ? { ...query, min: query.max, max: query.min }
    : query;

const firstValues = (raw: SearchParams): Record<string, string | undefined> =>
  Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, [value].flat()[0]]));

/** The list's search parameters, checked in this one place. */
export const parseItemsQuery = (raw: SearchParams): ItemsQuery =>
  orderRange(schema.parse(firstValues(raw)));

/** The query as URL parameters, leaving out what is the default or empty. */
export const itemsQueryToParams = (query: ItemsQuery): Record<string, string | undefined> => ({
  q: query.q,
  category: query.category,
  sort: query.sort === DEFAULT_ITEM_SORT ? undefined : query.sort,
  min: query.min?.toString(),
  max: query.max?.toString(),
});
