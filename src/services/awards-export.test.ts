import { expect, it, vi } from 'vitest';
import { parseAwardsQuery } from '@/lib/awards-query';
import { getAwardRows } from '@/services/awards-export';

const selectAwards = vi.hoisted(() => vi.fn(() => Promise.resolve([])));

vi.mock('@/services/awards', () => ({ selectAwards }));
vi.mock('@/lib/db', () => ({ getDb: () => 'the database' }));
// Both need Next's request store, which a unit test has not got.
vi.mock('next/cache', () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

it('reads the rows by the search text, so two spellings of a name share one entry', async () => {
  const query = parseAwardsQuery({ winner: 'BŪVE' });
  await getAwardRows({ query, limit: 50 });
  expect(selectAwards).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ query: { ...query, winner: 'buve' }, limit: 50, offset: 0 })
  );
});
