import { z } from 'zod';
import {
  AGE_LIMITS,
  AWARD_SORTS,
  AWARDS_SEARCH_MAX_LENGTH,
  BUYER_KINDS,
  DEFAULT_AWARD_SORT,
  DEFAULT_SORT_DIRECTION,
  SORT_DIRECTIONS,
} from '@/constants/awards';
import type { AwardsQuery } from '@/types/award';

type SearchParams = Record<string, string | string[] | undefined>;

/** A real calendar day written yyyy-mm-dd: not 2025-02-30, not 2025-13-01. */
const isCalendarDay = (text: string): boolean => {
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
};

// Every field falls back to its default on a bad value, so parsing never throws.
const name = z
  .string()
  .trim()
  .transform((text) => text.slice(0, AWARDS_SEARCH_MAX_LENGTH))
  .catch('');

const wholeNumber = ({ digits }: { digits: number }) =>
  z
    .string()
    .regex(new RegExp(`^\\d{1,${digits}}$`))
    .transform(Number)
    .optional()
    .catch(undefined);

const day = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isCalendarDay)
  .optional()
  .catch(undefined);

const schema = z.object({
  authority: name,
  winner: name,
  // Whole euros, up to 12 digits: numeric(14,2) holds 12 before the point.
  priceMin: wholeNumber({ digits: 12 }),
  priceMax: wholeNumber({ digits: 12 }),
  offersMin: wholeNumber({ digits: 4 }),
  offersMax: wholeNumber({ digits: 4 }),
  from: day,
  to: day,
  buyerKind: z.enum(BUYER_KINDS).optional().catch(undefined),
  age: z.enum(AGE_LIMITS).optional().catch(undefined),
  sort: z.enum(AWARD_SORTS).catch(DEFAULT_AWARD_SORT),
  direction: z.enum(SORT_DIRECTIONS).catch(DEFAULT_SORT_DIRECTION),
  page: z
    .string()
    .regex(/^[1-9]\d{0,5}$/)
    .transform(Number)
    .catch(1),
});

/** A range written the wrong way round is the range the visitor meant. */
const ordered = <Value extends number | string>({
  low,
  high,
}: {
  low: Value | undefined;
  high: Value | undefined;
}): [Value | undefined, Value | undefined] =>
  low !== undefined && high !== undefined && low > high ? [high, low] : [low, high];

const orderRanges = (query: AwardsQuery): AwardsQuery => {
  const [priceMin, priceMax] = ordered({ low: query.priceMin, high: query.priceMax });
  const [offersMin, offersMax] = ordered({ low: query.offersMin, high: query.offersMax });
  const [from, to] = ordered({ low: query.from, high: query.to });
  return { ...query, priceMin, priceMax, offersMin, offersMax, from, to };
};

const firstValues = (raw: SearchParams): Record<string, string | undefined> =>
  Object.fromEntries(Object.entries(raw).map(([key, value]) => [key, [value].flat()[0]]));

/** The list's search parameters, checked in this one place. A bad value never throws. */
export const parseAwardsQuery = (raw: SearchParams): AwardsQuery =>
  orderRanges(schema.parse(firstValues(raw)));

/** A value as a URL parameter; unset or empty gives `undefined`. */
const written = (value: number | string | undefined): string | undefined =>
  value === undefined || value === '' ? undefined : String(value);

/**
 * The query as URL parameters (the names are the fields' names), leaving out
 * what is empty or the default. The page is left out too: a link to another
 * page adds `page` itself.
 */
export const awardsQueryToParams = (query: AwardsQuery): Record<string, string | undefined> => ({
  authority: written(query.authority),
  winner: written(query.winner),
  priceMin: written(query.priceMin),
  priceMax: written(query.priceMax),
  offersMin: written(query.offersMin),
  offersMax: written(query.offersMax),
  from: written(query.from),
  to: written(query.to),
  buyerKind: written(query.buyerKind),
  age: written(query.age),
  sort: query.sort === DEFAULT_AWARD_SORT ? undefined : query.sort,
  direction: query.direction === DEFAULT_SORT_DIRECTION ? undefined : query.direction,
});
