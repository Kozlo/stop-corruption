import { describe, expect, it } from 'vitest';
import { youngWinnerAge } from '@/utils/winner-age';

describe('youngWinnerAge', () => {
  it('counts months under a year, at least one', () => {
    expect(youngWinnerAge({ days: 0 })).toEqual({ years: 0, months: 1 });
    expect(youngWinnerAge({ days: 213 })).toEqual({ years: 0, months: 7 });
  });

  it('counts years and months from a year', () => {
    expect(youngWinnerAge({ days: 460 })).toEqual({ years: 1, months: 3 });
  });

  it('gives nothing from two years, for an unknown age, or a negative one', () => {
    expect(youngWinnerAge({ days: 730 })).toBeNull();
    expect(youngWinnerAge({ days: null })).toBeNull();
    expect(youngWinnerAge({ days: -3 })).toBeNull();
  });
});
