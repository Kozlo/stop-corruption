import { describe, expect, it } from 'vitest';
import { awardsQueryToParams, parseAwardsQuery } from '@/lib/awards-query';
import { viewOf } from '@/utils/award-view';

describe('what was bought, in the address', () => {
  it('reads a main group of what was bought, and ignores a longer code or a group there is not', () => {
    expect(parseAwardsQuery({ cpv: '03' }).cpv).toBe('03');
    for (const cpv of ['3', '45000000', '45%', '46', '']) {
      expect(parseAwardsQuery({ cpv }).cpv).toBeUndefined();
    }
  });

  it('is written back as it was read, and makes a view’s filters no longer the view', () => {
    const query = parseAwardsQuery({ single: '1', cpv: '45' });
    expect(awardsQueryToParams(query)).toMatchObject({ single: '1', cpv: '45' });
    expect(viewOf({ query })).toBeNull();
    expect(viewOf({ query: { ...query, cpv: undefined } })).toBe('single');
  });
});
