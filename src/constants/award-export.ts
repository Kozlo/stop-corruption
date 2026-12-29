/** The columns of the CSV download, in order: a new one goes last, so that a reader by position keeps working. Their headings are in `download.columns` of every dictionary. */
export const AWARD_CSV_COLUMNS = [
  'decided',
  'authority',
  'authorityId',
  'buyerKind',
  'winner',
  'winnerId',
  'winnerKind',
  'parties',
  'price',
  'framework',
  'offers',
  'procedure',
  'oneTender',
  'atLimit',
  'registered',
  'ageDays',
  'turnover',
  'reportPeriodEnd',
  'termDays',
  'eisUrl',
  'id',
  'cpv',
  'cpvName',
  'title',
] as const;

/**
 * How long Vercel's CDN keeps a download or a feed: served as it is for five
 * minutes, and for five more while a new one is made. That is within the pages' own
 * rule, the `minutes` profile of `cacheLife`: five minutes in a browser, an hour at
 * most on the server.
 */
export const EXPORT_CDN_CACHE = 's-maxage=300, stale-while-revalidate=300';
