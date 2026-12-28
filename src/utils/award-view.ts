import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { DEFAULT_AWARD_SORT, DEFAULT_SORT_DIRECTION } from '@/constants/awards';
import type { AwardsQuery } from '@/types/award';
import type { AwardView, AwardViewId, ViewFilters } from '@/types/award-view';

/**
 * What each view sets. The list shows a view's explanation when its filters
 * are exactly these (the order, the page and one company's or buyer's id
 * aside: `viewOf` below).
 */
export const AWARD_VIEWS: Record<AwardViewId, AwardView> = {
  single: { filters: { single: true }, strength: 'tested' },
  repeat: {
    filters: { repeat: true },
    sort: { sort: 'authority', direction: 'asc' },
    strength: 'pattern',
  },
  split: {
    filters: { split: true },
    sort: { sort: 'authority', direction: 'asc' },
    strength: 'pattern',
  },
  limit: {
    filters: { limit: true },
    sort: { sort: 'price', direction: 'desc' },
    strength: 'pattern',
  },
  'young-single': { filters: { age: '1y', single: true }, strength: 'study' },
  direct: { filters: { procedure: 'direct' }, strength: 'mixed' },
  young: { filters: { age: '1y' }, strength: 'study' },
  turnover: {
    filters: { share: 'whole' },
    sort: { sort: 'share', direction: 'desc' },
    strength: 'context',
  },
};

/** Every field a view may set, so that a query with one more filter is not the view. */
const FILTER_FIELDS = [
  'name',
  'authority',
  'winner',
  'title',
  'priceMin',
  'priceMax',
  'offersMin',
  'offersMax',
  'from',
  'to',
  'buyerKind',
  'age',
  'share',
  'procedure',
  'cpv',
  'single',
  'limit',
  'repeat',
  'split',
] as const satisfies ReadonlyArray<keyof ViewFilters>;

/** An unset field, an empty name and an unchecked box are the same: not set. */
const setValue = (value: boolean | number | string | undefined): string | undefined =>
  value === undefined || value === '' || value === false ? undefined : String(value);

/** Whether the query narrows the list by anything but whose contracts it asks for (the exact ids). */
export const isFiltered = ({ query }: { query: AwardsQuery }): boolean =>
  FILTER_FIELDS.some((field) => setValue(query[field]) !== undefined);

/** The view whose filters the query has, exactly (the order, the page and the exact ids aside), or null. */
export const viewOf = ({ query }: { query: AwardsQuery }): AwardViewId | null =>
  AWARD_VIEW_IDS.find((id) =>
    FILTER_FIELDS.every(
      (field) => setValue(query[field]) === setValue(AWARD_VIEWS[id].filters[field])
    )
  ) ?? null;

/** The whole query a view opens: its filters on the first page, in its order. */
export const viewQuery = ({ id }: { id: AwardViewId }): AwardsQuery => {
  const view = AWARD_VIEWS[id];
  return {
    authority: '',
    winner: '',
    sort: DEFAULT_AWARD_SORT,
    direction: DEFAULT_SORT_DIRECTION,
    page: 1,
    ...view.filters,
    ...view.sort,
  };
};
