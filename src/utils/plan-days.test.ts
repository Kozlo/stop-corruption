import { describe, expect, it } from 'vitest';
import { planDays, rigaDay } from '@/utils/plan-days';

const NONE = { date: null, from: null, to: null };

// 2026-12-01 09:00 UTC is 11:00 in Riga (UTC+2).
const NOW = Date.parse('2026-12-01T09:00:00Z');

describe('rigaDay', () => {
  it('is the day in Riga, which is ahead of UTC', () => {
    expect(rigaDay({ now: Date.parse('2026-11-30T22:30:00Z') })).toBe('2026-12-01');
    expect(rigaDay({ now: Date.parse('2026-07-01T21:30:00Z') })).toBe('2026-07-02');
    expect(rigaDay({ now: Date.parse('2026-07-01T20:30:00Z') })).toBe('2026-07-01');
  });
});

describe('planDays', () => {
  it('takes yesterday in Riga time and the six days before, oldest first', () => {
    const plan = planDays({ params: NONE, now: NOW });
    expect(plan).toEqual({
      days: [
        '2026-11-24',
        '2026-11-25',
        '2026-11-26',
        '2026-11-27',
        '2026-11-28',
        '2026-11-29',
        '2026-11-30',
      ],
    });
  });

  it('goes by the Riga date just after midnight there, while it is still the day before in UTC', () => {
    const plan = planDays({ params: NONE, now: Date.parse('2026-11-30T22:30:00Z') });
    expect(plan).toMatchObject({ days: expect.arrayContaining(['2026-11-30']) });
    expect('days' in plan && plan.days.at(-1)).toBe('2026-11-30');
  });

  it('crosses a month and a year', () => {
    const plan = planDays({ params: NONE, now: Date.parse('2027-01-03T09:00:00Z') });
    expect('days' in plan && plan.days).toEqual([
      '2026-12-27',
      '2026-12-28',
      '2026-12-29',
      '2026-12-30',
      '2026-12-31',
      '2027-01-01',
      '2027-01-02',
    ]);
  });

  it('takes one date', () => {
    expect(planDays({ params: { ...NONE, date: '2026-03-27' }, now: NOW })).toEqual({
      days: ['2026-03-27'],
    });
  });

  it('takes a range, both ends in', () => {
    expect(
      planDays({ params: { ...NONE, from: '2026-02-27', to: '2026-03-02' }, now: NOW })
    ).toEqual({
      days: ['2026-02-27', '2026-02-28', '2026-03-01', '2026-03-02'],
    });
  });

  it('takes 62 days and refuses 63', () => {
    const ok = planDays({ params: { ...NONE, from: '2026-09-01', to: '2026-11-01' }, now: NOW });
    expect('days' in ok && ok.days.length).toBe(62);
    const long = planDays({ params: { ...NONE, from: '2026-08-31', to: '2026-11-01' }, now: NOW });
    expect(long).toEqual({ error: 'A range is at most 62 days' });
  });

  it.each([
    [{ date: 'yesterday' }],
    [{ date: '2026-02-30' }],
    [{ date: '2026-1-5' }],
    [{ date: '1999-12-31' }],
    [{ from: '2026-11-01' }],
    [{ to: '2026-11-01' }],
    [{ from: '2026-11-05', to: '2026-11-01' }],
    [{ date: '2026-11-01', from: '2026-11-01', to: '2026-11-02' }],
    [{ date: '2026-12-01' }],
    [{ from: '2026-11-29', to: '2026-12-02' }],
  ])('refuses %j', (params) => {
    expect(planDays({ params: { ...NONE, ...params }, now: NOW })).toHaveProperty('error');
  });
});
