import { describe, expect, it } from 'vitest';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { parseAwardsQuery } from '@/lib/awards-query';
import { viewOf, viewQuery } from '@/utils/award-view';

describe('viewOf', () => {
  it('finds every view from its own query, and from its own address', () => {
    for (const id of AWARD_VIEW_IDS) {
      expect(viewOf({ query: viewQuery({ id }) }), id).toBe(id);
    }
    expect(viewOf({ query: parseAwardsQuery({ age: '1y', single: '1' }) })).toBe('young-single');
    expect(viewOf({ query: parseAwardsQuery({ single: '1' }) })).toBe('single');
  });

  it('ignores the order, the page and one company’s or buyer’s id', () => {
    const query = parseAwardsQuery({
      limit: '1',
      sort: 'winner',
      page: '3',
      authorityId: '90000000001',
    });
    expect(viewOf({ query })).toBe('limit');
  });

  it('is no view when one more filter is set, or one is missing', () => {
    expect(viewOf({ query: parseAwardsQuery({ single: '1', priceMin: '1000' }) })).toBeNull();
    expect(viewOf({ query: parseAwardsQuery({ single: '1', winner: 'Paraugs' }) })).toBeNull();
    expect(viewOf({ query: parseAwardsQuery({ age: '6m' }) })).toBeNull();
    expect(viewOf({ query: parseAwardsQuery({}) })).toBeNull();
  });
});
