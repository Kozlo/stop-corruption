import { describe, expect, it } from 'vitest';
import { termLength } from '@/utils/term-length';

describe('termLength', () => {
  it('says whole years when the term is a whole number of years', () => {
    expect(termLength({ termDays: 1096 })).toEqual({ unit: 'years', count: 3 });
    expect(termLength({ termDays: 1826 })).toEqual({ unit: 'years', count: 5 });
    expect(termLength({ termDays: 3654 })).toEqual({ unit: 'years', count: 10 });
  });

  it('says months when it is not, to the nearest month', () => {
    expect(termLength({ termDays: 400 })).toEqual({ unit: 'months', count: 13 });
    expect(termLength({ termDays: 913 })).toEqual({ unit: 'months', count: 30 });
  });
});
