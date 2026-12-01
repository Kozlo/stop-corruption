import { describe, expect, it } from 'vitest';
import { splitOrder } from '@/utils/split-order';

describe('splitOrder', () => {
  it('splits the sort and the direction', () => {
    expect(splitOrder({ order: 'price-desc' })).toEqual({ sort: 'price', direction: 'desc' });
  });

  it('gives nothing for a value of another shape', () => {
    expect(splitOrder({ order: '' })).toEqual({});
    expect(splitOrder({ order: 'price' })).toEqual({});
    expect(splitOrder({ order: 'a-b-c' })).toEqual({});
  });
});
