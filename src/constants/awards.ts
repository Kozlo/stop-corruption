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

/** The main groups of the EU's Common Procurement Vocabulary: the first two digits of a code. */
export const CPV_GROUPS = [
  '03',
  '09',
  '14',
  '15',
  '16',
  '18',
  '19',
  '22',
  '24',
  '30',
  '31',
  '32',
  '33',
  '34',
  '35',
  '37',
  '38',
  '39',
  '41',
  '42',
  '43',
  '44',
  '45',
  '48',
  '50',
  '51',
  '55',
  '60',
  '63',
  '64',
  '65',
  '66',
  '70',
  '71',
  '72',
  '73',
  '75',
  '76',
  '77',
  '79',
  '80',
  '85',
  '90',
  '92',
  '98',
] as const;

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

/**
 * A contract that runs longer than this many days is set against the turnover
 * by one year's part of its price (`price * DAYS_PER_YEAR / term`); a shorter
 * one, one of 0 days and one with no stated term, by the whole price. 380 days
 * is the last term the label under the price (`termLength`, months of 30.4375
 * days) rounds to twelve months: a term is long exactly when it reads "13
 * months" or more, so no row reads "for 1 year" with a per-year comparison. A
 * term runs from the conclusion when no start is stated, and a one-year
 * contract is often signed some days before it starts.
 */
export const YEAR_TERM_MAX_DAYS = 380;

export const DAYS_PER_YEAR = 365.25;

/**
 * The kind of procedure, from the notice type, the procedure type and the
 * stated reason for a direct award: `direct` without a call for competition
 * (`neg-wo-call`, a voluntary `*-exante` notice, or a notice that states a
 * reason for awarding without a call), `competition` when another procedure type is stated,
 * `unstated` when none is (and on a row imported before the type was read).
 */
export const PROCEDURE_KINDS = ['competition', 'direct', 'unstated'] as const;

/** The procedure type of a negotiated procedure without a call for competition. */
export const DIRECT_PROCEDURE_TYPE = 'neg-wo-call';

/** The end of a voluntary (ex ante) notice type: `pil-exante`, `sps-exante`, `adjil-exante`. */
export const VOLUNTARY_NOTICE_SUFFIX = '-exante';

/** The lot's framework kind that says it is not a framework agreement (null says nothing either). */
export const NO_LOT_FRAMEWORK = 'none';

export const WINNER_KINDS = ['company', 'foreign', 'person'] as const;

export const AWARDS_PAGE_SIZE = 25;

/** A CSV download holds at most this many rows, the first in the list's order. */
export const AWARDS_EXPORT_MAX = 5_000;

/** A feed holds this many of the newest rows. */
export const AWARDS_FEED_SIZE = 50;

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

/** A buyer's page names at most this many companies under "Wins most often". */
export const TOP_WINNERS_SHOWN = 5;

/** The legal basis of a small procurement (Public Procurement Law, section 9): what the feed states as `procedureLegalBasis`. */
export const SMALL_PROCUREMENT_BASIS = 'law-9';

/**
 * The euros below which a small procurement is allowed, until the end of 2027
 * (Public Procurement Law): 170,000 for works, 42,000 for goods and services.
 * From 2028 the law has other figures; this table changes then.
 */
export const SMALL_PROCUREMENT_LIMITS = { works: 170_000, other: 42_000 } as const;

/** The mark "at the limit": a small procurement priced at this many hundredths of its limit or more. */
export const AT_LIMIT_PERCENT = 95;

/** The filter "repeated single tenders": the buyer and the company met at least this many times in competitions with one tender. */
export const REPEAT_MIN_PROCEDURES = 3;

/** The filter "small purchases that add up": at least this many procedures of one buyer from one company in one year. */
export const SPLIT_MIN_PROCEDURES = 2;

/**
 * `cacheLife` of the figures that need no query (home page, "Red flags"), in seconds. Asked again
 * every six hours at most, should an import die before it expires the tag; never served more than
 * a day old, so the last imported day cannot set off the out-of-date warning on fresh rows.
 */
export const FIGURES_CACHE_LIFE = { stale: 300, revalidate: 21_600, expire: 86_400 };
