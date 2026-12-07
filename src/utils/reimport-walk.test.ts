import { describe, expect, it } from 'vitest';
import {
  addDays,
  allRanges,
  describeRequest,
  isDay,
  nextRange,
  nextState,
  readAnswer,
  startWalk,
  stopReason,
  yesterdayInRiga,
  type WalkAnswer,
  type WalkDay,
  type WalkState,
} from '@/utils/reimport-walk';

const days = (entries: [string, string][]): WalkAnswer => ({
  kind: 'days',
  days: entries.map(([day, status]): WalkDay => ({ day, status, rows: 10 })),
});

const RANGE = { from: '2024-01-01', to: '2024-01-03' };
const STATE: WalkState = startWalk({ from: '2024-01-01', end: '2024-03-01' });

describe('the days', () => {
  it('counts across a month, a leap day and a year', () => {
    expect(addDays({ day: '2024-02-28', days: 1 })).toBe('2024-02-29');
    expect(addDays({ day: '2023-12-31', days: 1 })).toBe('2024-01-01');
    expect(addDays({ day: '2024-03-01', days: -1 })).toBe('2024-02-29');
  });

  it('takes yesterday in Riga, which is ahead of UTC', () => {
    expect(yesterdayInRiga({ now: Date.parse('2026-12-06T22:30:00Z') })).toBe('2026-12-06');
    expect(yesterdayInRiga({ now: Date.parse('2026-12-06T21:30:00Z') })).toBe('2026-12-05');
  });

  it('knows a real day', () => {
    expect(isDay({ text: '2024-02-29' })).toBe(true);
    expect(isDay({ text: '2023-02-29' })).toBe(false);
    expect(isDay({ text: '25-10-2023' })).toBe(false);
  });
});

describe('the ranges', () => {
  it('are at most 31 days, oldest first, the last one ending yesterday', () => {
    const ranges = allRanges({ from: '2023-10-25', end: '2023-12-31' });
    expect(ranges).toEqual([
      { from: '2023-10-25', to: '2023-11-24' },
      { from: '2023-11-25', to: '2023-12-25' },
      { from: '2023-12-26', to: '2023-12-31' },
    ]);
  });

  it('is one day when the walk starts yesterday, and none after', () => {
    expect(allRanges({ from: '2026-12-06', end: '2026-12-06' })).toEqual([
      { from: '2026-12-06', to: '2026-12-06' },
    ]);
    expect(nextRange({ state: startWalk({ from: '2026-12-07', end: '2026-12-06' }) })).toBeNull();
  });
});

describe('the next step', () => {
  it('goes on after the range when every day is done', () => {
    const answer = days([
      ['2024-01-01', 'imported'],
      ['2024-01-02', 'missing'],
      ['2024-01-03', 'unchanged'],
    ]);
    expect(nextState({ state: STATE, range: RANGE, answer })).toMatchObject({
      start: '2024-01-04',
      strike: null,
    });
  });

  it('goes on from the first skipped day, without counting it as a failure', () => {
    const answer = days([
      ['2024-01-01', 'imported'],
      ['2024-01-02', 'skipped'],
      ['2024-01-03', 'skipped'],
    ]);
    expect(nextState({ state: STATE, range: RANGE, answer })).toMatchObject({
      start: '2024-01-02',
      strike: null,
    });
  });

  it('goes on from a failed day, counting it, even when later days were imported', () => {
    const answer = days([
      ['2024-01-01', 'imported'],
      ['2024-01-02', 'failed'],
      ['2024-01-03', 'imported'],
    ]);
    expect(nextState({ state: STATE, range: RANGE, answer })).toMatchObject({
      start: '2024-01-02',
      strike: { day: '2024-01-02', count: 1 },
    });
  });

  it('steps over a day that fails three times in a row, and lists it', () => {
    let state = STATE;
    let range = RANGE;
    const answer = days([['2024-01-01', 'failed']]);
    for (let attempt = 0; attempt < 3; attempt += 1) {
      state = nextState({ state, range, answer });
      range = nextRange({ state }) ?? RANGE;
    }
    expect(state).toMatchObject({ start: '2024-01-02', strike: null, steppedOver: ['2024-01-01'] });
  });

  it('counts a day left out of the answer and a skipped first day as failures', () => {
    const answers: WalkAnswer[] = [
      days([['2024-01-02', 'imported']]),
      days([['2024-01-01', 'skipped']]),
    ];
    for (const answer of answers) {
      expect(nextState({ state: STATE, range: RANGE, answer })).toMatchObject({
        start: '2024-01-01',
        strike: { day: '2024-01-01', count: 1 },
      });
    }
  });

  it('starts the count again for another day', () => {
    const state = { ...STATE, strike: { day: '2023-12-31', count: 2 } };
    const answer = days([['2024-01-01', 'failed']]);
    expect(nextState({ state, range: RANGE, answer }).strike).toEqual({
      day: '2024-01-01',
      count: 1,
    });
  });
});

describe('a request the site does not answer', () => {
  const error: WalkAnswer = { kind: 'error', message: 'status 503' };

  it('never counts against a day: the same range is asked again', () => {
    const state = { ...STATE, strike: { day: '2024-01-01', count: 2 } };
    expect(nextState({ state, range: RANGE, answer: error })).toEqual({ ...state, errors: 1 });
  });

  it('stops the walk the third time in a row, naming the day to start again from', () => {
    let state = STATE;
    for (let attempt = 0; attempt < 2; attempt += 1) {
      state = nextState({ state, range: RANGE, answer: error });
      expect(stopReason({ state })).toBeNull();
    }
    state = nextState({ state, range: RANGE, answer: error });
    expect(state.steppedOver).toEqual([]);
    expect(stopReason({ state })).toBe(
      'the site did not answer 3 times in a row; start again with --from 2024-01-01'
    );
  });

  it('starts the count again after an answer with days, whatever they say', () => {
    const answers = [
      days([
        ['2024-01-01', 'imported'],
        ['2024-01-02', 'imported'],
        ['2024-01-03', 'imported'],
      ]),
      days([
        ['2024-01-01', 'imported'],
        ['2024-01-02', 'skipped'],
      ]),
      days([['2024-01-01', 'failed']]),
    ];
    // With a strike of 2, the failed day is stepped over: that path resets the count too.
    for (const strike of [null, { day: '2024-01-01', count: 2 }]) {
      for (const answer of answers) {
        const state = { ...STATE, errors: 2, strike };
        const after = nextState({ state, range: RANGE, answer });
        expect(after.errors).toBe(0);
        expect(
          stopReason({ state: nextState({ state: after, range: RANGE, answer: error }) })
        ).toBeNull();
      }
    }
  });
});

describe('reading an answer', () => {
  const body = JSON.stringify({ days: [{ day: '2024-01-01', status: 'imported', rows: 3 }] });

  it('takes the days of a 200 and of a 500 (a failed day)', () => {
    const expected = { kind: 'days', days: [{ day: '2024-01-01', status: 'imported', rows: 3 }] };
    expect(readAnswer({ status: 200, body })).toEqual(expected);
    expect(readAnswer({ status: 500, body })).toEqual(expected);
  });

  it('stops for a wrong secret or a refused range', () => {
    expect(readAnswer({ status: 401, body: '' }).kind).toBe('fatal');
    expect(readAnswer({ status: 400, body: '{"error":"x"}' }).kind).toBe('fatal');
  });

  it('stops for a redirect, naming its status and --site', () => {
    for (const status of [301, 302, 307, 308]) {
      expect(readAnswer({ status, body: '' })).toEqual({
        kind: 'fatal',
        message: `${status}: the site redirects; give --site the address it answers on`,
      });
    }
  });

  it('tries again for no answer, another status, or a body that is not the report', () => {
    for (const [status, text] of [
      [0, ''],
      [504, body],
      [500, 'An error occurred'],
      [200, '{"days":[{"day":1}]}'],
      [200, '[]'],
    ] as const) {
      expect(readAnswer({ status, body: text }).kind).toBe('error');
    }
  });
});

describe('the line of a request', () => {
  it('says the range, the days imported, the rows and the time', () => {
    const answer = days([
      ['2024-01-01', 'imported'],
      ['2024-01-02', 'missing'],
      ['2024-01-03', 'skipped'],
    ]);
    expect(describeRequest({ range: RANGE, answer, seconds: 201 })).toBe(
      '2024-01-01 to 2024-01-03: 1 days imported, 30 rows written, 1 not done from 2024-01-03, 201 s'
    );
    const error: WalkAnswer = { kind: 'error', message: 'status 504' };
    expect(describeRequest({ range: RANGE, answer: error, seconds: 300 })).toBe(
      '2024-01-01 to 2024-01-03: status 504, 300 s'
    );
  });
});
