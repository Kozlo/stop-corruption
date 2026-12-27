import { expect, it } from 'vitest';
import { awardsQueryToParams, parseAwardsQuery } from '@/lib/awards-query';

it('reads an id the same way however it is spaced, and writes its digits', () => {
  const spellings = [' 40000000001', '400000-00001', '4000 000 0001', 'LV40000000001'];
  for (const id of [...spellings, 'LV-40000000001', '400000\u201300001']) {
    const query = parseAwardsQuery({ winnerId: id, authorityId: id });
    expect(query).toMatchObject({ winnerId: '40000000001', authorityId: '40000000001' });
    expect(awardsQueryToParams(query).winnerId).toBe('40000000001');
  }
  for (const id of ['LV01019012345', '010190 12345', 'LV-010190-12345', '321234\u201356789']) {
    const query = parseAwardsQuery({ winnerId: id, authorityId: id });
    expect(query.winnerId).toBeUndefined();
    expect(query.authorityId).toBeUndefined();
  }
});
