import { describe, expect, it } from 'vitest';
import { awardsQueryToParams, parseAwardsQuery } from '@/lib/awards-query';
import { viewOf } from '@/utils/award-view';

describe('the title of the contract, in the address', () => {
  it('is read as typed, and an empty one is no filter', () => {
    expect(parseAwardsQuery({ title: '  Ceļu remonts ' }).title).toBe('Ceļu remonts');
    for (const title of ['', '   ', undefined]) {
      expect(parseAwardsQuery({ title }).title).toBeUndefined();
    }
  });

  it('is written back as it was read, and makes a view’s filters no longer the view', () => {
    const query = parseAwardsQuery({ single: '1', title: 'remonts' });
    expect(awardsQueryToParams(query)).toMatchObject({ single: '1', title: 'remonts' });
    expect(viewOf({ query })).toBeNull();
  });
});
