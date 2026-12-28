import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { awards } from '@/lib/schema';
import { award, database, ids, page, total, testState } from '@/test-support/awards-database-kit';
import { openTestDatabase } from '@/test-support/test-database';

// What the contract is for, on the list's own SQL (PGlite): the row's title, the search by its
// words, and the table's own rule that a private person's contract has none.

const client = new PGlite({ extensions: { pg_trgm } });
const authorityId = '90000000001';

beforeAll(async () => {
  Object.assign(testState, await openTestDatabase({ client }));
  await database()
    .insert(awards)
    .values([
      award({ n: 1, authorityId, title: 'Parauga ielas seguma remonts' }),
      award({ n: 2, authorityId, title: 'Remonts skolā, 50% apmērā' }),
      award({ n: 3, authorityId, title: 'Papīra piegāde' }),
      award({ n: 4, authorityId, title: null }),
    ]);
}, 30_000);

afterAll(async () => {
  await client.close();
});

const found = async (title: string) => ids(await page({ title })).sort();

describe('what the contract is for', () => {
  it('is on the row as published, or null', async () => {
    const rows = await page({ sort: 'winner', direction: 'asc' });
    expect(rows.map((row) => row.title)).toEqual([
      'Parauga ielas seguma remonts',
      'Remonts skolā, 50% apmērā',
      'Papīra piegāde',
      null,
    ]);
  });

  it('is found by every word typed, in any order, without case or marks', async () => {
    expect(await found('remonts')).toEqual(['Paraugs 1', 'Paraugs 2']);
    expect(await found('REMONTS  iela')).toEqual(['Paraugs 1']);
    expect(await found('papira')).toEqual(['Paraugs 3']);
    expect(await found('remonts papīra')).toEqual([]);
    expect(await total({ title: 'remonts' })).toBe(2);
  });

  it('reads a sign of a pattern as itself, and no word as no filter', async () => {
    expect(await found('50%')).toEqual(['Paraugs 2']);
    expect(await found('_')).toEqual([]);
    expect(await total({ title: '' })).toBe(4);
  });

  it('is refused by the table where a private person won or bought', async () => {
    const titled = award({ n: 9, authorityId, title: 'Papīra piegāde' });
    const noName = { winnerName: null, winnerSearch: null, winnerCompanyId: null };
    const insert = (row: typeof awards.$inferInsert) => database().insert(awards).values(row);
    await expect(insert({ ...titled, ...noName, winnerKind: 'person' })).rejects.toThrow();
    await expect(
      insert({ ...titled, authorityName: null, authoritySearch: null, authorityId: null })
    ).rejects.toThrow();
    await expect(insert({ ...titled, titleSearch: null })).rejects.toThrow();
    // The same rows without a title are taken.
    const untitled = { ...titled, title: null, titleSearch: null };
    await insert({ ...untitled, ...noName, winnerKind: 'person', current: false });
  });
});
