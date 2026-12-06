import { describe, expect, it } from 'vitest';
import { isUnusualPeriod, periodMonths, turnoverFlag } from '@/utils/report-period';

describe('periodMonths', () => {
  it.each([
    ['2025-01-01', '2025-12-31', 12],
    ['2024-01-01', '2024-12-31', 12],
    ['2025-06-01', '2025-12-31', 7],
    ['2024-07-01', '2025-06-30', 12],
    ['2023-08-01', '2024-12-31', 17],
  ])('counts %s to %s as %i months', (start, end, months) => {
    expect(periodMonths({ start, end })).toBe(months);
  });

  it('gives null for a missing date or a period that runs backwards', () => {
    expect(periodMonths({ start: null, end: '2025-12-31' })).toBeNull();
    expect(periodMonths({ start: '2025-12-31', end: '2025-01-01' })).toBeNull();
  });
});

describe('isUnusualPeriod', () => {
  it('is false from 11 to 13 months and true outside them', () => {
    expect([10, 11, 12, 13, 14].map(isUnusualPeriod)).toEqual([true, false, false, false, true]);
    expect(isUnusualPeriod(null)).toBe(false);
  });
});

describe('turnoverFlag', () => {
  const base = { comparable: true, price: 1000, turnover: 500 };

  it('gives the times for a price above the turnover, and for one equal to it', () => {
    expect(turnoverFlag(base)).toEqual({ kind: 'times', times: 2 });
    expect(turnoverFlag({ ...base, turnover: 1000 })).toEqual({ kind: 'times', times: 1 });
  });

  it('gives none for a turnover of 0', () => {
    expect(turnoverFlag({ ...base, turnover: 0 })).toEqual({ kind: 'none' });
  });

  it('gives nothing for a price below the turnover, a row that is not comparable or has no price', () => {
    expect(turnoverFlag({ ...base, turnover: 1001 })).toBeNull();
    expect(turnoverFlag({ ...base, comparable: false })).toBeNull();
    expect(turnoverFlag({ ...base, price: null })).toBeNull();
    expect(turnoverFlag({ ...base, turnover: -5 })).toBeNull();
    expect(turnoverFlag({ ...base, price: 0, turnover: 0 })).toBeNull();
  });
});
