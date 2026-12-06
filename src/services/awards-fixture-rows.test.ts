import { describe, expect, it } from 'vitest';
import { isComparable } from '@/services/awards-fixture-rows';

const REPORT = { start: '2025-01-01', end: '2025-12-31', turnover: 1000, employees: 5 };
const ROW = {
  price: 1000,
  parties: 1,
  framework: false,
  report: REPORT,
  decided: '2026-06-01',
};

describe('the fixture copy of the comparable rule', () => {
  it('accepts a priced single-party row with a recent report', () => {
    expect(isComparable(ROW)).toBe(true);
  });

  it('never accepts a price of 0, with a turnover of 0 or any other', () => {
    expect(isComparable({ ...ROW, price: 0 })).toBe(false);
    expect(isComparable({ ...ROW, price: 0, report: { ...REPORT, turnover: 0 } })).toBe(false);
  });

  it('refuses a missing price, a group, a framework, no report and an old report', () => {
    expect(isComparable({ ...ROW, price: null })).toBe(false);
    expect(isComparable({ ...ROW, parties: 2 })).toBe(false);
    expect(isComparable({ ...ROW, framework: true })).toBe(false);
    expect(isComparable({ ...ROW, report: undefined })).toBe(false);
    expect(isComparable({ ...ROW, decided: '2028-01-01' })).toBe(false);
  });
});
