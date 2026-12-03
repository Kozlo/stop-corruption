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

/** A longer name search is cut to this many characters (code points). */
export const AWARDS_SEARCH_MAX_LENGTH = 100;

/** A higher page in the address is read as this one (the data fills about 3,300). */
export const AWARDS_PAGE_MAX = 10_000;

/** A date filter outside these years is ignored: the data starts in 2023, and Postgres has no year 0. */
export const AWARDS_YEAR_MIN = 2000;

export const AWARDS_YEAR_MAX = 2100;

/** The cache tag of everything a page reads from the awards tables; the daily import expires it. */
export const AWARDS_CACHE_TAG = 'awards';
