export const AWARD_SORTS = [
  'decided',
  'price',
  'offers',
  'winner',
  'authority',
  'registered',
] as const;

export const DEFAULT_AWARD_SORT = 'decided';

export const SORT_DIRECTIONS = ['asc', 'desc'] as const;

export const DEFAULT_SORT_DIRECTION = 'desc';

/** `project` for `mk-*` notice types, `service` for `sps-*`, else `public`. */
export const BUYER_KINDS = ['public', 'project', 'service'] as const;

/** How young the winner was on the decision day: under six months, a year, two years. */
export const AGE_LIMITS = ['6m', '1y', '2y'] as const;

export const WINNER_KINDS = ['company', 'foreign', 'person'] as const;

export const AWARDS_PAGE_SIZE = 25;

/** A longer name search is cut to this. */
export const AWARDS_SEARCH_MAX_LENGTH = 100;
