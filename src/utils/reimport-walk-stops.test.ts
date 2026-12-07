import { describe, expect, it } from 'vitest';
import {
  addDays,
  nextRange,
  nextState,
  pauseBeforeNext,
  readAnswer,
  siteProblem,
  startWalk,
  steppedOverLine,
  steppedOverList,
  stopReason,
  type WalkAnswer,
  type WalkDay,
  type WalkState,
} from '@/utils/reimport-walk';

const days = (entries: [string, string][]): WalkAnswer => ({
  kind: 'days',
  days: entries.map(([day, status]): WalkDay => ({ day, status, rows: 10 })),
});

/** Every day of the range failed, as when the feed or the database is down. */
const allFailed = ({ from }: { from: string }): WalkAnswer => ({
  kind: 'days',
  days: [{ day: from, status: 'failed', rows: 0, error: 'fetch failed' }],
});

const RANGE = { from: '2024-01-01', to: '2024-01-03' };
const STATE: WalkState = startWalk({ from: '2024-01-01', end: '2024-03-01' });

/** Asks until `count` days have been stepped over or the walk stops; every answer from `answer`. */
const walkUntil = ({
  count,
  answer,
}: {
  count: number;
  answer: (range: { from: string; to: string }) => WalkAnswer;
}) => {
  let state = STATE;
  const lines: string[] = [];
  for (let request = 0; request < 30; request += 1) {
    const range = nextRange({ state });
    if (range === null) break;
    const after = nextState({ state, range, answer: answer(range) });
    const line = steppedOverLine({ before: state, after, answer: answer(range) });
    if (line !== null) lines.push(line);
    state = after;
    if (stopReason({ state }) !== null || state.steppedOver.length >= count) break;
  }
  return { state, lines };
};

describe('days that keep failing', () => {
  it('stop the walk once three days in a row have been stepped over, naming the first', () => {
    const { state } = walkUntil({ count: 9, answer: (range) => allFailed(range) });
    expect(state.steppedOver).toEqual(['2024-01-01', '2024-01-02', '2024-01-03']);
    expect(stopReason({ state })).toBe(
      '3 days in a row were stepped over with no day read in between: the feed or the database ' +
        'looks down; start again with --from 2024-01-01'
    );
  });

  it('do not stop the walk while a day is read between them', () => {
    // Every first open day fails; the day after it is read, so it is not an outage.
    const answer = (range: { from: string }): WalkAnswer => ({
      kind: 'days',
      days: [
        { day: range.from, status: 'failed', rows: 0 },
        { day: addDays({ day: range.from, days: 1 }), status: 'imported', rows: 1 },
      ],
    });
    const { state } = walkUntil({ count: 4, answer });
    expect(state.steppedOver).toHaveLength(4);
    expect(stopReason({ state })).toBeNull();
  });

  it('pause before a range whose first open day failed is asked again, not after it is stepped over', () => {
    const once = nextState({ state: STATE, range: RANGE, answer: allFailed(RANGE) });
    expect(pauseBeforeNext({ before: STATE, after: once, answer: allFailed(RANGE) })).toBe(true);
    const third = { ...STATE, strike: { day: '2024-01-01', count: 2 } };
    const over = nextState({ state: third, range: RANGE, answer: allFailed(RANGE) });
    expect(pauseBeforeNext({ before: third, after: over, answer: allFailed(RANGE) })).toBe(false);
    const read = days([
      ['2024-01-01', 'imported'],
      ['2024-01-02', 'skipped'],
    ]);
    const onward = nextState({ state: once, range: RANGE, answer: read });
    expect(pauseBeforeNext({ before: once, after: onward, answer: read })).toBe(false);
    const error: WalkAnswer = { kind: 'error', message: 'status 503' };
    expect(
      pauseBeforeNext({
        before: STATE,
        after: nextState({ state: STATE, range: RANGE, answer: error }),
        answer: error,
      })
    ).toBe(true);
  });
});

describe('a day stepped over', () => {
  it('is said at once, with the import error text when the answer gave one', () => {
    const { lines } = walkUntil({ count: 1, answer: (range) => allFailed(range) });
    expect(lines).toEqual(['stepped over 2024-01-01 after 3 failures in a row: fetch failed']);
  });

  it('says when the answer gave no reason', () => {
    const third = { ...STATE, strike: { day: '2024-01-01', count: 2 } };
    const answer = days([['2024-01-02', 'imported']]);
    const after = nextState({ state: third, range: RANGE, answer });
    expect(steppedOverLine({ before: third, after, answer })).toBe(
      'stepped over 2024-01-01 after 3 failures in a row: the answer gave no reason'
    );
    expect(steppedOverLine({ before: after, after, answer })).toBeNull();
  });

  it('keeps the error text of each day of an answer', () => {
    const body = JSON.stringify({
      days: [
        { day: '2024-01-01', status: 'failed', rows: 0, error: 'relation does not exist' },
        { day: '2024-01-02', status: 'imported', rows: 3 },
      ],
    });
    expect(readAnswer({ status: 500, body })).toEqual({
      kind: 'days',
      days: [
        { day: '2024-01-01', status: 'failed', rows: 0, error: 'relation does not exist' },
        { day: '2024-01-02', status: 'imported', rows: 3 },
      ],
    });
  });

  it('is listed before the walk ends, whatever the exit', () => {
    expect(steppedOverList({ steppedOver: [] })).toEqual([]);
    expect(steppedOverList({ steppedOver: ['2024-01-01', '2024-01-09'] })).toEqual([
      '2 day(s) were stepped over after failing 3 times in a row:',
      '  2024-01-01',
      '  2024-01-09',
      'Read one again with: /api/import?date=<day>&force=1',
    ]);
  });
});

describe('the address of the site', () => {
  it('takes https anywhere, and http only on this machine', () => {
    for (const text of [
      'https://pretkorupciju.lv',
      'http://localhost:3000',
      'http://127.0.0.1:3000',
      'http://[::1]:3000',
    ]) {
      expect(siteProblem({ text })).toBeNull();
    }
  });

  it('refuses http elsewhere, saying the secret would go unencrypted', () => {
    for (const text of [
      'http://pretkorupciju.lv',
      'http://10.0.0.5',
      'http://localhost.example.lv',
    ]) {
      expect(siteProblem({ text })).toBe(
        `--site ${text} is plain http, which would send CRON_SECRET unencrypted; http is only for localhost, 127.0.0.1 and [::1]`
      );
    }
  });

  it('refuses what is no http or https address', () => {
    for (const text of ['ftp://pretkorupciju.lv', 'pretkorupciju.lv']) {
      expect(siteProblem({ text })).toBe(`--site is an http or https address, not ${text}`);
    }
  });
});
