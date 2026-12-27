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

/** The register's annual reports: one row per report (`id`, the period, the scale, the currency). */
export const REPORTS_RESOURCE_ID = '27fcc5ec-c63b-4bfd-bb08-01f073a52d04';

/** Income statements, by the report's `id` (`statement_id`): `net_turnover`, `net_income`. */
export const INCOME_STATEMENTS_RESOURCE_ID = 'd5fd17ef-d32e-40cb-8399-82b780095af0';

/** Balance sheets, by the report's `id` (`statement_id`): `equity`. */
export const BALANCE_SHEETS_RESOURCE_ID = '50ef4f26-f410-4007-b296-22043ca3dc43';

/** The company's own annual report. `UKGP` is a group's (larger) and is never taken. */
export const REPORT_SOURCE_TYPE = 'UGP';

/** Reports for financial years that ended on or after this day; since then every one is in euros. */
export const REPORTS_FROM = '2020-01-01';

/** The only currency taken; a statement in any other is left out. */
export const REPORT_CURRENCY = 'EUR';

/** What a figure is multiplied by for each `rounded_to_nearest`; any other scale is left out. */
export const REPORT_SCALES: Readonly<Record<string, number>> = { ONES: 1, THOUSANDS: 1000 };

/** Ids per reports query: 200 answered in under a second with about 1,000 rows (2026-12-06). */
export const REPORTS_BATCH_SIZE = 200;

/** Companies whose reports the daily import asks for at the end of one run. */
export const REPORTS_RUN_LIMIT = 1000;

/** The import asks for reports only while at least this much of the route's time is left. */
export const REPORTS_MIN_LEFT_MS = 30_000;

/** A company's reports are asked for again after this many days. */
export const REPORTS_STALE_DAYS = 30;

/** A figure of this size or more, in euros, does not fit `numeric(16, 2)`: its statement is left out. */
export const MAX_REPORT_FIGURE = 1e14;

/** The largest value of an `integer` column: more employees than this leaves the statement out. */
export const MAX_EMPLOYEES = 2_147_483_647;

/** The longest a failure is told in a log line or an answer. */
export const MAX_ERROR_LENGTH = 300;

/** Rows per `INSERT` of reports: 9 columns each stay far below Postgres's 65,535 parameters. */
export const REPORT_INSERT_CHUNK = 1000;

/** Ids per register query (the datastore's own limit is not documented). */
export const REGISTER_BATCH_SIZE = 200;

/** A Latvian company or personal number. The only shape that may enter the register's SQL. */
export const LATVIAN_ID_PATTERN = /^\d{11}$/;

/** What may stand between the digits of a number: white space, any dash, a minus, and signs that are not seen. */
export const NUMBER_SPACING = /[\s\p{Pd}\u2212\u00AD\u200B-\u200F\u2060]/gu;

/** The country before a Latvian number, as VAT numbers have it: `LV40003000001`. */
export const COUNTRY_BEFORE_NUMBER = /^LV/i;

/** An old personal code starts with the day of birth, a new one with 32; companies start at 40. */
export const FIRST_COMPANY_PREFIX = 40;

/**
 * A Latvian personal code in its two parts, with any sign or space between
 * them, alone or among other words: `p.k. 010190/12345`. Not a part of a longer
 * number, and its first part is a date (ddmmyy) or starts with 32, so that two
 * other numbers side by side, or a telephone number (371...), are not one.
 */
export const PARTED_PERSONAL_CODE =
  /(?<!\d)(?:(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])\d{2}|32\d{4})[\s\p{Pd}\u2212\u00AD\u200B-\u200F\u2060./_]+\d{5}(?!\d)/u;

/** The same code without a break. A letter right before it makes it another number: `FR32123456789`. */
export const PERSONAL_CODE_IN_WORDS =
  /(?<![\p{L}\d])(?:(?:0[1-9]|[12]\d|3[01])(?:0[1-9]|1[0-2])\d{2}|32\d{4})\d{5}(?!\d)/u;

/**
 * Where a person's number has 11 digits and a company's is shorter: 8 digits in
 * Estonia, 9 in Lithuania (the OECD's pages on the tax numbers of the two). With
 * each, how its own code is written before a number.
 */
export const ELEVEN_DIGIT_PERSON_COUNTRIES: ReadonlyMap<string, RegExp> = new Map([
  ['EST', /^(?:EST|EE)/i],
  ['LTU', /^(?:LTU|LT)/i],
]);

/**
 * A personal number of those two that does not already start below 40: the
 * century and the sex (4 to 6), the date of birth as yymmdd, a serial of three
 * digits and the check digit (`src/utils/personal-number-check.ts`).
 * 40 (the years 1900 to 1909) is left out: Latvian company numbers start so,
 * and a foreign company's branch in Latvia has one.
 */
export const NEIGHBOUR_PERSONAL_NUMBER =
  /^(?:4[1-9]|[56]\d)\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{4}$/;

/**
 * Rows per `INSERT`: each row binds 34 parameters (33 values, and the notice id
 * in `current`'s subquery), so 500 rows bind 17,000, far below Postgres's 65,535.
 */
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
