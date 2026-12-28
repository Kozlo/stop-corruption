import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { awards } from '@/lib/schema';
import { award, database, ids, page, total, testState } from '@/test-support/awards-database-kit';
import { openTestDatabase } from '@/test-support/test-database';

// What was bought, on the list's own SQL (PGlite): the row's code and the filter by main group.

const client = new PGlite({ extensions: { pg_trgm } });

beforeAll(async () => {
  Object.assign(testState, await openTestDatabase({ client }));
  await database()
    .insert(awards)
    .values([
      award({ n: 1, cpv: '45233120-6' }),
      award({ n: 2, cpv: '30192000-1' }),
      award({ n: 3, cpv: '45000000-7' }),
      // The group's digits further on in the code are not the group.
      award({ n: 4, cpv: '39454500-1' }),
      award({ n: 5, cpv: null }),
    ]);
}, 30_000);

afterAll(async () => {
  await client.close();
});

describe('what was bought', () => {
  it('is the code as the notice states it, or null', async () => {
    const rows = await page({ sort: 'winner', direction: 'asc' });
    expect(rows.map((row) => row.cpv)).toEqual([
      '45233120-6',
      '30192000-1',
      '45000000-7',
      '39454500-1',
      null,
    ]);
  });

  it('is filtered by its main group, and the count is the page’s', async () => {
    expect(ids(await page({ cpv: '45' })).sort()).toEqual(['Paraugs 1', 'Paraugs 3']);
    expect(await total({ cpv: '45' })).toBe(2);
    expect(await total({ cpv: '98' })).toBe(0);
    expect(await total({})).toBe(5);
  });
});
