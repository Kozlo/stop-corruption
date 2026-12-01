/**
 * The notice types that are an award: every `formType: result` notice except
 * the two design-contest results (`research/feed.md`, section 2.3).
 */
export const AWARD_NOTICE_TYPES = [
  'pil-award',
  'pil-concluded-contract',
  'pil-award-social',
  'sps-award',
  'sps-award-social',
  'mk-result',
  'sps-iv-result',
  'adjil-award',
  'pppl-award',
  'pil-exante',
  'sps-exante',
  'adjil-exante',
] as const;

/** The open-data feed: one JSON file per day. */
export const FEED_BASE_URL = 'https://open.iub.gov.lv/data/notice';

/** A day file is a few megabytes; a server that stalls longer than this is a failure. */
export const FEED_TIMEOUT_MS = 20_000;

/** The Enterprise Register's open data, queried by the data.gov.lv datastore. */
export const REGISTER_SQL_URL = 'https://data.gov.lv/dati/api/3/action/datastore_search_sql';

export const REGISTER_RESOURCE_ID = '25e80bf3-f107-4ab4-89ef-251b5b9374e9';

export const REGISTER_TIMEOUT_MS = 15_000;

/** Ids per register query (the datastore's own limit is not documented). */
export const REGISTER_BATCH_SIZE = 200;

/** A Latvian company or personal number. The only shape that may enter the register's SQL. */
export const LATVIAN_ID_PATTERN = /^\d{11}$/;

/** An old personal code starts with the day of birth, a new one with 32; companies start at 40. */
export const FIRST_COMPANY_PREFIX = 40;

/** Rows per `INSERT`: 22 columns each stay far below Postgres's 65,535 parameters. */
export const AWARD_INSERT_CHUNK = 500;

export const IMPORT_DEFAULT_DAYS = 7;

export const IMPORT_MAX_DAYS = 62;

/** The route's `maxDuration`, in milliseconds. */
export const IMPORT_ROUTE_LIMIT_MS = 300_000;

/** A day that would start after this many milliseconds is left for the next run. */
export const IMPORT_BUDGET_MS = 200_000;

/** The end-of-run register lookups need at least this long to be worth starting. */
export const HEAL_MIN_LEFT_MS = 30_000;

/** Winner ids looked up at the end of one run. */
export const HEAL_LIMIT = 400;

/** An id the register did not hold is asked about again after this long: a young company may not be in yet. */
export const HEAL_STALE_DAYS = 7;

export const IMPORT_TIME_ZONE = 'Europe/Riga';
