export const AWARD_SORTS = [
  'decided',
  'price',
  'offers',
  'winner',
  'authority',
  'registered',
  'turnover',
  'share',
] as const;

export const DEFAULT_AWARD_SORT = 'decided';

export const SORT_DIRECTIONS = ['asc', 'desc'] as const;

export const DEFAULT_SORT_DIRECTION = 'desc';

/** `project` for `mk-*` notice types, `service` for `sps-*`, else `public`. */
export const BUYER_KINDS = ['public', 'project', 'service'] as const;

/** How young the winner was on the decision day: under six months, a year, two years. */
export const AGE_LIMITS = ['6m', '1y', '2y'] as const;

/**
 * The contract's price against the winner's turnover: at least half, at least
 * the whole, at least twice.
 */
export const SHARE_LIMITS = ['half', 'whole', 'double'] as const;

/**
 * The test is `price * price-factor >= turnover * turnover-factor`: a
 * multiplication on each side, never a division, so nothing is rounded.
 */
export const SHARE_FACTORS: Record<
  (typeof SHARE_LIMITS)[number],
  { price: number; turnover: number }
> = {
  half: { price: 2, turnover: 1 },
  whole: { price: 1, turnover: 1 },
  double: { price: 1, turnover: 2 },
};

/** A price is set against a turnover only if the report ended no more than this many months before the decision. */
export const REPORT_MAX_AGE_MONTHS = 24;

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

/** The panel of a company lists this many of its newest annual reports. */
export const PANEL_REPORTS_SHOWN = 5;
