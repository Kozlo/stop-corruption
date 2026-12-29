import { z } from 'zod';
import {
  AGE_LIMITS,
  AWARD_SORTS,
  AWARDS_PAGE_MAX,
  AWARDS_SEARCH_MAX_LENGTH,
  AWARDS_YEAR_MAX,
  AWARDS_YEAR_MIN,
  BUYER_KINDS,
  CPV_GROUPS,
  DEFAULT_AWARD_SORT,
  DEFAULT_SORT_DIRECTION,
  PROCEDURE_KINDS,
  SHARE_LIMITS,
  SORT_DIRECTIONS,
} from '@/constants/awards';
import { DEFAULT_LOCALE, isLocale, type Locale } from '@/lib/i18n/locales';
import type { AwardsQuery } from '@/types/award';
import type { AwardViewId } from '@/types/award-view';
import { viewQuery } from '@/utils/award-view';
import { buildQueryString } from '@/utils/build-query-string';
import { isAuthorityId, isWinnerId } from '@/utils/exact-ids';
import { registrationNumber } from '@/utils/registration-number';
import { splitOrder } from '@/utils/split-order';

type SearchParams = Record<string, string | string[] | undefined>;

/**
 * A real calendar day written yyyy-mm-dd, in a year from 2000 to 2100: not
 * 2025-02-30, not 2025-13-01, and not 0000-01-01 (JavaScript has a year 0,
 * Postgres does not and would refuse the query).
 */
const isCalendarDay = (text: string): boolean => {
  const year = Number(text.slice(0, 4));
  if (year < AWARDS_YEAR_MIN || year > AWARDS_YEAR_MAX) return false;
  const time = Date.parse(`${text}T00:00:00Z`);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(text);
};

/** U+0000 to U+001F and U+007F: Postgres refuses a NUL in a pattern, and none belongs in a name. */
const isControlCharacter = (character: string): boolean => {
  const code = character.codePointAt(0) ?? 0;
  return code <= 0x1f || code === 0x7f;
};

/**
 * A name as typed, without control characters, trimmed, and cut by code
 * points so that no half of a surrogate pair is left at the end. Trimmed again
 * after the cut: the address written from it reads back as the same name.
 */
const cleanName = (text: string): string => {
  const kept = Array.from(text)
    .filter((character) => !isControlCharacter(character))
    .join('')
    .trim();
  return Array.from(kept).slice(0, AWARDS_SEARCH_MAX_LENGTH).join('').trimEnd();
};

// Every field falls back to its default on a bad value, so parsing never throws.
const name = z.string().transform(cleanName).catch('');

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

/** An exact id, read as the import stores it; anything that is not one is ignored, as an unset filter. */
const exactId = ({ valid }: { valid: (id: string) => boolean }) =>
  z
    .string()
    .transform((id) => registrationNumber({ id }))
    .refine(valid)
    .optional()
    .catch(undefined);

/** A checkbox in the address: only `1` sets it. */
const flag = z
  .literal('1')
  .transform(() => true)
  .optional()
  .catch(undefined);

const schema = z.object({
  name: name.transform((text) => (text === '' ? undefined : text)),
  authority: name,
  winner: name,
  title: name.transform((text) => (text === '' ? undefined : text)),
  // Whole euros, up to 12 digits: numeric(14,2) holds 12 before the point.
  priceMin: wholeNumber({ digits: 12 }),
  priceMax: wholeNumber({ digits: 12 }),
  offersMin: wholeNumber({ digits: 4 }),
  offersMax: wholeNumber({ digits: 4 }),
  from: day,
  to: day,
  buyerKind: z.enum(BUYER_KINDS).optional().catch(undefined),
  age: z.enum(AGE_LIMITS).optional().catch(undefined),
  share: z.enum(SHARE_LIMITS).optional().catch(undefined),
  procedure: z.enum(PROCEDURE_KINDS).optional().catch(undefined),
  cpv: z.enum(CPV_GROUPS).optional().catch(undefined),
  // Only `1` sets one of these; any other value is ignored, as an unset filter.
  single: flag,
  limit: flag,
  repeat: flag,
  split: flag,
  winnerId: exactId({ valid: (id) => isWinnerId({ id }) }),
  authorityId: exactId({ valid: (id) => isAuthorityId({ id }) }),
  sort: z.enum(AWARD_SORTS).catch(DEFAULT_AWARD_SORT),
  direction: z.enum(SORT_DIRECTIONS).catch(DEFAULT_SORT_DIRECTION),
  // Capped, so an address cannot ask for an offset of millions.
  page: z
    .string()
    .regex(/^[1-9]\d*$/)
    .transform((text) => Math.min(Number(text), AWARDS_PAGE_MAX))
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
export const parseAwardsQuery = (raw: SearchParams): AwardsQuery => {
  const values = firstValues(raw);
  // The sort select is one field, `order` (`price-asc`): what a form sends
  // without JavaScript. `sort` or `direction`, which links write, win over it.
  const linked = values['sort'] !== undefined || values['direction'] !== undefined;
  const fromOrder = linked ? {} : splitOrder({ order: values['order'] ?? '' });
  return orderRanges(schema.parse({ ...fromOrder, ...values }));
};

/** A value as a URL parameter; unset or empty gives `undefined`. */
const written = (value: number | string | undefined): string | undefined =>
  value === undefined || value === '' ? undefined : String(value);

/**
 * The query as URL parameters (the names are the fields' names), leaving out
 * what is empty or the default. The page is left out too: a link to another
 * page adds `page` itself.
 */
export const awardsQueryToParams = (query: AwardsQuery): Record<string, string | undefined> => ({
  name: written(query.name),
  authority: written(query.authority),
  winner: written(query.winner),
  title: written(query.title),
  priceMin: written(query.priceMin),
  priceMax: written(query.priceMax),
  offersMin: written(query.offersMin),
  offersMax: written(query.offersMax),
  from: written(query.from),
  to: written(query.to),
  buyerKind: written(query.buyerKind),
  age: written(query.age),
  share: written(query.share),
  procedure: written(query.procedure),
  cpv: written(query.cpv),
  single: query.single === true ? '1' : undefined,
  limit: query.limit === true ? '1' : undefined,
  repeat: query.repeat === true ? '1' : undefined,
  split: query.split === true ? '1' : undefined,
  winnerId: written(query.winnerId),
  authorityId: written(query.authorityId),
  sort: query.sort === DEFAULT_AWARD_SORT ? undefined : query.sort,
  direction: query.direction === DEFAULT_SORT_DIRECTION ? undefined : query.direction,
});

/** The address of a ready-made view in the list, under a base path (`/en`). */
export const viewHref = ({ basePath, id }: { basePath: string; id: AwardViewId }): string =>
  `${basePath}${buildQueryString({ params: awardsQueryToParams(viewQuery({ id })) })}`;

/** The feed's rows: the query's filters, newest decision first, from the first row. */
export const feedQuery = (query: AwardsQuery): AwardsQuery => ({
  ...query,
  sort: 'decided',
  direction: 'desc',
  page: 1,
});

/** The language of a download or a feed: `lang=` in its address, else the default. */
export const exportLocale = ({ lang }: { lang: string | null }): Locale =>
  lang !== null && isLocale(lang) ? lang : DEFAULT_LOCALE;

/**
 * The address of the CSV download or the feed of a query, in a language. The
 * download keeps the query's order; the feed's is always newest first, so its
 * address leaves the order out and one filter set is one feed.
 */
export const exportHref = ({
  kind,
  query,
  locale,
}: {
  kind: 'csv' | 'feed';
  query: AwardsQuery;
  locale: Locale;
}): string => {
  const params = awardsQueryToParams(kind === 'feed' ? feedQuery(query) : query);
  return `/api/awards/${kind}${buildQueryString({ params: { ...params, lang: locale } })}`;
};
