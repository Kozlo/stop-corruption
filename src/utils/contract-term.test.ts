import { describe, expect, it } from 'vitest';
import { contractTermDays, isLongTerm, yearPart } from '@/utils/contract-term';

describe('contractTermDays', () => {
  it('counts from the conclusion to the end, in whole days', () => {
    expect(
      contractTermDays({ concluded: '2026-01-01', contractStart: null, contractEnd: '2027-01-01' })
    ).toBe(365);
    expect(
      contractTermDays({ concluded: '2028-01-01', contractStart: null, contractEnd: '2029-01-01' })
    ).toBe(366);
  });

  it('counts from the start when one is stated, rather than from the conclusion', () => {
    expect(
      contractTermDays({
        concluded: '2026-01-01',
        contractStart: '2026-03-01',
        contractEnd: '2026-03-31',
      })
    ).toBe(30);
  });

  it('is null with no end, or with neither a start nor a conclusion', () => {
    expect(
      contractTermDays({ concluded: '2026-01-01', contractStart: null, contractEnd: null })
    ).toBeNull();
    expect(
      contractTermDays({ concluded: null, contractStart: null, contractEnd: '2027-01-01' })
    ).toBeNull();
  });

  it('gives 0 for a contract that ends the day it starts, and a negative term as it is', () => {
    expect(
      contractTermDays({ concluded: '2026-05-05', contractStart: null, contractEnd: '2026-05-05' })
    ).toBe(0);
    expect(
      contractTermDays({ concluded: '2026-05-05', contractStart: null, contractEnd: '2026-05-01' })
    ).toBe(-4);
  });
});

describe('yearPart', () => {
  it('is the whole price for no term, a term of 0, and a term of up to 380 days', () => {
    for (const termDays of [null, 0, 200, 366, 380]) {
      expect(yearPart({ price: 1000, termDays })).toBe(1000);
    }
    expect(isLongTerm({ termDays: 380 })).toBe(false);
    expect(isLongTerm({ termDays: null })).toBe(false);
  });

  it('is the price times 365.25 over the term above 380 days', () => {
    expect(isLongTerm({ termDays: 381 })).toBe(true);
    expect(yearPart({ price: 1461, termDays: 1461 })).toBe(365.25);
    expect(yearPart({ price: 3000, termDays: 1096 })).toBeCloseTo(999.77, 2);
  });

  it('is null with no price', () => {
    expect(yearPart({ price: null, termDays: 1000 })).toBeNull();
  });
});
