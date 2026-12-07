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
import type { AwardsQuery } from '@/types/award';

// The contract's term and one year's part of the price, in the share filter
// and the share sort, on the list's own SQL (PGlite). Every winner's turnover
// is 1000, so a row's share is one year's part of its price over 1000.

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

const seed = async () => {
  await database()
    .insert(awards)
    .values([
      // Five years (1826 days): the whole price is 2.25 times the turnover, one year's part 0.45.
      award({ n: 1, price: 2250, concluded: '2026-07-01', contractEnd: '2031-07-01' }),
      // Three years from a stated start (1096 days): one year's part is about 3.0 times.
      award({
        n: 2,
        price: 9000,
        concluded: '2026-06-20',
        contractStart: '2026-08-01',
        contractEnd: '2029-08-01',
      }),
      // No stated end: compared whole, 2.2 times.
      award({ n: 3, price: 2200, concluded: '2026-07-01' }),
      // 0 days: compared whole, 1.5 times.
      award({ n: 4, price: 1500, concluded: '2026-07-01', contractEnd: '2026-07-01' }),
      // Imported before the facts were read: compared whole, as today, 1.2 times.
      award({ n: 5, price: 1200 }),
      // 366 days is compared whole (1.004); 367 days by one year's part (0.9992).
      award({ n: 6, price: 1004, concluded: '2027-01-01', contractEnd: '2028-01-02' }),
      award({ n: 7, price: 1004, concluded: '2027-01-01', contractEnd: '2028-01-03' }),
    ]);
  await database()
    .insert(companyReports)
    .values(
      [1, 2, 3, 4, 5, 6, 7].map((n) => report({ company: n, end: '2025-12-31', turnover: 1000 }))
    );
};

/** The winners' names the page lists, in name order. */
const found = async (changes: Partial<AwardsQuery>) =>
  ids(await page({ ...changes, sort: 'winner', direction: 'asc' }));

describe('the term of a row', () => {
  it('is the end less the start, or else less the conclusion, and null with no end', async () => {
    await seed();
    const rows = await page({ sort: 'winner', direction: 'asc' });
    expect(rows.map((row) => row.termDays)).toEqual([1826, 1096, null, 0, null, 366, 367]);
    expect(rows.every((row) => row.comparable)).toBe(true);
  });
});

describe('the share filter, on one year’s part of the price', () => {
  it('leaves out the five-year contract whose whole price is above the turnover', async () => {
    await seed();
    for (const share of ['half', 'whole', 'double'] as const) {
      expect(await found({ share })).not.toContain('Paraugs 1');
    }
  });

  it('keeps the three-year contract that stays above, and the one with no end, compared whole', async () => {
    await seed();
    expect(await found({ share: 'double' })).toEqual(['Paraugs 2', 'Paraugs 3']);
  });

  it('compares a term of 0 days, no term and 366 days whole, and 367 days by one year’s part', async () => {
    await seed();
    expect(await found({ share: 'whole' })).toEqual([
      'Paraugs 2',
      'Paraugs 3',
      'Paraugs 4',
      'Paraugs 5',
      'Paraugs 6',
    ]);
    expect(await found({ share: 'half' })).toEqual([
      'Paraugs 2',
      'Paraugs 3',
      'Paraugs 4',
      'Paraugs 5',
      'Paraugs 6',
      'Paraugs 7',
    ]);
  });

  it('counts the same rows as the page lists', async () => {
    await seed();
    for (const share of ['half', 'whole', 'double'] as const) {
      expect(await total({ share })).toBe((await found({ share })).length);
    }
  });
});

describe('the share sort, on one year’s part of the price', () => {
  it('orders by one year’s part over the turnover, in either direction', async () => {
    await seed();
    const order = ['Paraugs 2', 'Paraugs 3', 'Paraugs 4', 'Paraugs 5', 'Paraugs 6', 'Paraugs 7'];
    expect(ids(await page({ sort: 'share', direction: 'desc' }))).toEqual([...order, 'Paraugs 1']);
    expect(ids(await page({ sort: 'share', direction: 'asc' }))).toEqual([
      'Paraugs 1',
      ...order.reverse(),
    ]);
  });
});
