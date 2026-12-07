// The decisions of `scripts/reimport.mjs`, the walk that reads every day file
// again with `force=1`. Here, not in `scripts/`, so that the tests (which run
// `src/**/*.test.ts`) reach them. The script is plain Node and loads this file
// as it is (Node strips the types), so it imports nothing: no `@/` alias, no
// package. That is also why the Riga day is worked out here again rather than
// taken from `plan-days.ts`.

/** The first day file the feed has. */
export const WALK_FIRST_DAY = '2023-10-25';

/** Days asked for in one request; the route takes up to 62, its time budget fewer. */
export const WALK_RANGE_DAYS = 31;

/** A day that fails this many times in a row is stepped over and listed at the end. */
export const WALK_TRIES = 3;

/** Requests the site does not answer, in a row, before the walk stops. */
export const WALK_ERRORS = 3;

/**
 * Days stepped over in a row, with no day read in between, before the walk
 * stops: that many is an outage of the feed or the database, not bad files.
 */
export const WALK_STEPPED_IN_ROW = 3;

const DAY_MS = 86_400_000;

const ISO_DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Whether the text is a real `yyyy-mm-dd` day. */
export const isDay = ({ text }: { text: string }): boolean => {
  const match = ISO_DAY.exec(text);
  if (!match) return false;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

/** The day `days` after `day` (before, when negative), as `yyyy-mm-dd`. */
export const addDays = ({ day, days }: { day: string; days: number }): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY_MS).toISOString().slice(0, 10);

/** Yesterday in Riga time: the newest day that has a file. */
export const yesterdayInRiga = ({ now }: { now: number }): string => {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Riga',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(now));
  return addDays({ day: today, days: -1 });
};

/** The hosts `--site` may name over plain `http:`: this machine only (`URL` keeps the brackets of `[::1]`). */
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]']);

/**
 * Why `--site` is refused, before any request; null when it is fine. The secret
 * goes in a header, so plain `http:` is taken only for this machine.
 */
export const siteProblem = ({ text }: { text: string }): string | null => {
  const site = URL.canParse(text) ? new URL(text) : null;
  if (site === null || !['http:', 'https:'].includes(site.protocol)) {
    return `--site is an http or https address, not ${text}`;
  }
  if (site.protocol === 'http:' && !LOCAL_HOSTS.has(site.hostname)) {
    return `--site ${text} is plain http, which would send CRON_SECRET unencrypted; http is only for localhost, 127.0.0.1 and [::1]`;
  }
  return null;
};

export interface WalkRange {
  from: string;
  to: string;
}

/** Where the walk is: the first day not read yet, the last day to read, the current day's failures. */
export interface WalkState {
  start: string;
  end: string;
  /** The day that failed last and how many times in a row; null when none. */
  strike: { day: string; count: number } | null;
  /** Days that failed `WALK_TRIES` times in a row and were stepped over. */
  steppedOver: string[];
  /** The days stepped over since an answer last reported a day done (`WALK_STEPPED_IN_ROW`). */
  overInRow: string[];
  /** Requests in a row that came back with no import's answer (`error`); a `days` answer resets it. */
  errors: number;
}

export interface WalkDay {
  day: string;
  status: string;
  rows: number;
  /** The import's error text for the day, when its answer gives one. */
  error?: string;
}

/**
 * What a request came back with: the days of the import's answer (status 200,
 * or 500 when a day failed), an error worth trying again (no answer, a time-out,
 * another status), or one that no retry mends (401: the secret; 400: the range;
 * a redirect, which `node:https` does not follow: `--site` is not the address
 * the site answers on).
 */
export type WalkAnswer =
  | { kind: 'days'; days: WalkDay[] }
  | { kind: 'error'; message: string }
  | { kind: 'fatal'; message: string };

export const startWalk = ({ from, end }: { from: string; end: string }): WalkState => ({
  start: from,
  end,
  strike: null,
  steppedOver: [],
  overInRow: [],
  errors: 0,
});

/** The next range to ask for, at most `WALK_RANGE_DAYS` days; null when the walk is done. */
export const nextRange = ({ state }: { state: WalkState }): WalkRange | null => {
  if (state.start > state.end) return null;
  const last = addDays({ day: state.start, days: WALK_RANGE_DAYS - 1 });
  return { from: state.start, to: last < state.end ? last : state.end };
};

/** Every range the walk asks for when every day is read at the first try (`--dry-run`). */
export const allRanges = ({ from, end }: { from: string; end: string }): WalkRange[] => {
  const ranges: WalkRange[] = [];
  let range = nextRange({ state: startWalk({ from, end }) });
  while (range !== null) {
    ranges.push(range);
    range = nextRange({ state: startWalk({ from: addDays({ day: range.to, days: 1 }), end }) });
  }
  return ranges;
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const toDay = (entry: unknown): WalkDay | null => {
  if (!isRecord(entry) || typeof entry.day !== 'string' || typeof entry.status !== 'string') {
    return null;
  }
  return {
    day: entry.day,
    status: entry.status,
    rows: typeof entry.rows === 'number' ? entry.rows : 0,
    ...(typeof entry.error === 'string' ? { error: entry.error } : {}),
  };
};

const parseJson = ({ body }: { body: string }): unknown => {
  try {
    return JSON.parse(body);
  } catch {
    return null;
  }
};

/** A status no retry mends, as the message the walk stops with; null for any other. */
const refusal = ({ status, body }: { status: number; body: string }): string | null => {
  if (status === 401) return '401: the site refused CRON_SECRET';
  if (status === 400) return `400: ${body.slice(0, 200)}`;
  if (status >= 300 && status < 400) {
    return `${status}: the site redirects; give --site the address it answers on`;
  }
  return null;
};

/** The import's answer, read from the response's status and text. */
export const readAnswer = ({ status, body }: { status: number; body: string }): WalkAnswer => {
  const refused = refusal({ status, body });
  if (refused !== null) return { kind: 'fatal', message: refused };
  const parsed = parseJson({ body });
  const listed = isRecord(parsed) && Array.isArray(parsed.days) ? parsed.days.map(toDay) : null;
  if ((status !== 200 && status !== 500) || listed === null || listed.includes(null)) {
    return { kind: 'error', message: `status ${status === 0 ? 'none' : status}` };
  }
  return { kind: 'days', days: listed.flatMap((day) => (day === null ? [] : [day])) };
};

/** A day that needs nothing more: read, unchanged, or not published. */
const DONE = new Set(['imported', 'unchanged', 'missing']);

/** The first day of the range the answer does not report done, and its status (null when absent). */
const firstOpen = ({ range, days }: { range: WalkRange; days: WalkDay[] }) => {
  const status = new Map(days.map((entry) => [entry.day, entry.status]));
  for (let day = range.from; day <= range.to; day = addDays({ day, days: 1 })) {
    const stated = status.get(day) ?? null;
    if (stated === null || !DONE.has(stated)) return { day, status: stated };
  }
  return null;
};

/** `overInRow` once an answer with days is in: emptied when the answer reports any day done. */
const overInRowAfter = ({ state, days }: { state: WalkState; days: WalkDay[] }): string[] =>
  days.some((entry) => DONE.has(entry.status)) ? [] : state.overInRow;

/**
 * Where the walk goes on after one answer. Every day of the range done: the day
 * after it. Otherwise from the first day that is not: a `skipped` day (the
 * import's time ran out) is asked again next; a `failed` one, a day missing from
 * the answer, or a range whose very first day was skipped counts as a failure
 * of that day, and the third in a row steps over it. An answer that reports
 * any day done empties `overInRow`; a day stepped over is added to it. A request with no
 * import's answer (`error`) says nothing about a day: it only counts toward
 * `WALK_ERRORS` (`stopReason`), and the same range is asked again.
 * Not for a `fatal` answer: the walk stops there.
 */
export const nextState = ({
  state,
  range,
  answer,
}: {
  state: WalkState;
  range: WalkRange;
  answer: WalkAnswer;
}): WalkState => {
  if (answer.kind !== 'days') return { ...state, errors: state.errors + 1 };
  const read = { ...state, overInRow: overInRowAfter({ state, days: answer.days }), errors: 0 };
  const open = firstOpen({ range, days: answer.days });
  if (open === null) return { ...read, start: addDays({ day: range.to, days: 1 }), strike: null };
  const failed = open.status !== 'skipped' || open.day === range.from;
  const sameDay = state.strike?.day === open.day ? state.strike : null;
  if (!failed) return { ...read, start: open.day, strike: sameDay };
  const count = (sameDay?.count ?? 0) + 1;
  if (count < WALK_TRIES) return { ...read, start: open.day, strike: { day: open.day, count } };
  return {
    ...read,
    start: addDays({ day: open.day, days: 1 }),
    strike: null,
    steppedOver: [...state.steppedOver, open.day],
    overInRow: [...read.overInRow, open.day],
  };
};

/**
 * Why the walk stops here: the site has not answered `WALK_ERRORS` times in a
 * row, or `WALK_STEPPED_IN_ROW` days in a row were stepped over (`--from` the
 * first of them); else null.
 */
export const stopReason = ({ state }: { state: WalkState }): string | null => {
  if (state.errors >= WALK_ERRORS) {
    return `the site did not answer ${WALK_ERRORS} times in a row; start again with --from ${state.start}`;
  }
  const [first] = state.overInRow;
  if (first === undefined || state.overInRow.length < WALK_STEPPED_IN_ROW) return null;
  return (
    `${state.overInRow.length} days in a row were stepped over with no day read in between: ` +
    `the feed or the database looks down; start again with --from ${first}`
  );
};

/**
 * Whether to pause before the next request: after a request with no import's
 * answer, and before a range is asked again because its first open day failed
 * (not after the day is stepped over: the next range starts on another day).
 */
export const pauseBeforeNext = ({
  before,
  after,
  answer,
}: {
  before: WalkState;
  after: WalkState;
  answer: WalkAnswer;
}): boolean => {
  if (answer.kind !== 'days') return true;
  if (after.strike === null) return false;
  const earlier = before.strike?.day === after.strike.day ? before.strike.count : 0;
  return after.strike.count > earlier;
};

/** The line said when the answer made the walk step over a day, with the import's error text; else null. */
export const steppedOverLine = ({
  before,
  after,
  answer,
}: {
  before: WalkState;
  after: WalkState;
  answer: WalkAnswer;
}): string | null => {
  if (after.steppedOver.length === before.steppedOver.length) return null;
  const day = after.steppedOver.at(-1) ?? '';
  const stated =
    answer.kind === 'days' ? answer.days.find((entry) => entry.day === day) : undefined;
  const reason = stated?.error ?? 'the answer gave no reason';
  return `stepped over ${day} after ${WALK_TRIES} failures in a row: ${reason}`;
};

/** The days stepped over, as the lines printed before the walk ends (whatever its exit); none when none. */
export const steppedOverList = ({ steppedOver }: { steppedOver: string[] }): string[] =>
  steppedOver.length === 0
    ? []
    : [
        `${steppedOver.length} day(s) were stepped over after failing ${WALK_TRIES} times in a row:`,
        ...steppedOver.map((day) => `  ${day}`),
        'Read one again with: /api/import?date=<day>&force=1',
      ];

/** One line for a request: the range, what was read, and how long it took. */
export const describeRequest = ({
  range,
  answer,
  seconds,
}: {
  range: WalkRange;
  answer: WalkAnswer;
  seconds: number;
}): string => {
  const head = `${range.from} to ${range.to}:`;
  if (answer.kind !== 'days') return `${head} ${answer.message}, ${seconds} s`;
  const imported = answer.days.filter((entry) => entry.status === 'imported').length;
  const rows = answer.days.reduce((sum, entry) => sum + entry.rows, 0);
  const open = answer.days.filter((entry) => !DONE.has(entry.status));
  const rest = open.length === 0 ? '' : `, ${open.length} not done from ${open[0]?.day ?? ''}`;
  return `${head} ${imported} days imported, ${rows} rows written${rest}, ${seconds} s`;
};
