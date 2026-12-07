import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { awards, companyReports } from '@/lib/schema';
import {
  award,
  database,
  ids,
  page,
  report,
  total,
  testState,
} from '@/test-support/awards-database-kit';
import { openTestDatabase } from '@/test-support/test-database';

const client = new PGlite({ extensions: { pg_trgm } });

beforeAll(async () => {
  Object.assign(testState, await openTestDatabase({ client }));
}, 30_000);

beforeEach(async () => {
  await testState.reset?.();
});

afterAll(async () => {
  await client.close();
});

describe('the sorts', () => {
  const seed = async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, price: 1000 }), // share 1
        award({ n: 2, price: 3000 }), // share 3
        award({ n: 3, price: 1000 }), // turnover 0: the largest share
        award({ n: 4, price: 1000 }), // no report
        award({ n: 5, price: 9000, parties: 2 }), // has a report, not comparable
      ]);
    await database()
      .insert(companyReports)
      .values([
        report({ company: 1, end: '2025-12-31', turnover: 1000 }),
        report({ company: 2, end: '2025-12-31', turnover: 1000 }),
        report({ company: 3, end: '2025-12-31', turnover: 0 }),
        report({ company: 5, end: '2025-12-31', turnover: 500 }),
      ]);
  };

  it('puts the largest share first, a turnover of 0 above any, and rows that are not comparable last either way', async () => {
    await seed();
    expect(ids(await page({ sort: 'share', direction: 'desc' }))).toEqual([
      'Paraugs 3',
      'Paraugs 2',
      'Paraugs 1',
      'Paraugs 5',
      'Paraugs 4',
    ]);
    const ascending = ids(await page({ sort: 'share', direction: 'asc' }));
    expect(ascending.slice(0, 3)).toEqual(['Paraugs 1', 'Paraugs 2', 'Paraugs 3']);
    expect(ascending.slice(3).sort()).toEqual(['Paraugs 4', 'Paraugs 5']);
  });

  it('never counts a price of 0 as comparable: it is no badge, no match and last in the share sort', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, price: 1000 }), // share 1
        award({ n: 2, price: 0 }), // price 0, turnover 0
        award({ n: 3, price: 0 }), // price 0, turnover 1000
      ]);
    await database()
      .insert(companyReports)
      .values([
        report({ company: 1, end: '2025-12-31', turnover: 1000 }),
        report({ company: 2, end: '2025-12-31', turnover: 0 }),
        report({ company: 3, end: '2025-12-31', turnover: 1000 }),
      ]);
    const descending = await page({ sort: 'share', direction: 'desc' });
    expect(ids(descending)[0]).toBe('Paraugs 1');
    expect(descending.filter((row) => row.comparable).map((row) => row.winnerName)).toEqual([
      'Paraugs 1',
    ]);
    expect(ids(await page({ sort: 'share', direction: 'asc' }))[0]).toBe('Paraugs 1');
    expect(ids(await page({ share: 'half' }))).toEqual(['Paraugs 1']);
  });

  it('sorts by turnover with the rows that have no report last either way', async () => {
    await seed();
    expect(ids(await page({ sort: 'turnover', direction: 'desc' })).slice(0, 4)).toEqual([
      'Paraugs 2',
      'Paraugs 1',
      'Paraugs 5',
      'Paraugs 3',
    ]);
    expect(ids(await page({ sort: 'turnover', direction: 'desc' })).at(-1)).toBe('Paraugs 4');
    expect(ids(await page({ sort: 'turnover', direction: 'asc' })).slice(0, 4)).toEqual([
      'Paraugs 3',
      'Paraugs 5',
      'Paraugs 1',
      'Paraugs 2',
    ]);
    expect(ids(await page({ sort: 'turnover', direction: 'asc' })).at(-1)).toBe('Paraugs 4');
  });
});

describe('a few thousand rows', () => {
  it('answers the default page, its count, the share filter and the share sort', async () => {
    const count = 4000;
    const rows = Array.from({ length: count }, (_, index) =>
      award({
        n: index + 1,
        price: 1000 + (index % 50) * 100,
        decided: `2026-0${1 + (index % 9)}-15`,
      })
    );
    const reports = Array.from({ length: count }, (_, index) =>
      [2023, 2024, 2025].map((year) =>
        report({ company: index + 1, end: `${year}-12-31`, turnover: 500 + ((index * 37) % 2000) })
      )
    ).flat();
    for (let from = 0; from < count; from += 500) {
      await database()
        .insert(awards)
        .values(rows.slice(from, from + 500));
      await database()
        .insert(companyReports)
        .values(reports.slice(from * 3, (from + 500) * 3));
    }
    // Measured by hand once: page 13 ms, count 7, share filter 24 (count 38), share sort 18.
    await page({ share: 'whole' });
    await page({ sort: 'share' });
    expect(await total()).toBe(count);
    expect((await page())[0]?.reportPeriodEnd).toBe('2025-12-31');
    expect(await total({ share: 'whole' })).toBeGreaterThan(0);
  }, 60_000);
});
