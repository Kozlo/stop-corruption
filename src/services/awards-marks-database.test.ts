import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { awards } from '@/lib/schema';
import { loadViewCounts } from '@/services/award-views';
import { award, database, ids, page, total, testState } from '@/test-support/awards-database-kit';
import { openTestDatabase } from '@/test-support/test-database';
import type { AwardsQuery } from '@/types/award';
import { viewQuery } from '@/utils/award-view';

// The mark "at the limit" and the filters "repeated single tenders" and "small purchases that
// add up", on the list's own SQL (PGlite).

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

/** The winners' names the page lists, in name order. */
const found = async (changes: Partial<AwardsQuery>) => ids(await page(changes)).sort();

describe('the mark "at the limit"', () => {
  const seed = () =>
    database()
      .insert(awards)
      .values([
        // Goods and services: the limit is 42,000, so 39,900 is 95% of it.
        award({ n: 1, legalBasis: 'law-9', nature: 'supplies', price: 39_900 }),
        award({ n: 2, legalBasis: 'law-9', nature: 'services', price: 39_899.99 }),
        award({ n: 3, legalBasis: 'law-9', nature: 'services', price: 41_999 }),
        // Works: the limit is 170,000, so 161,500 is 95% of it and 41,999 is far below.
        award({ n: 4, legalBasis: 'law-9', nature: 'works', price: 161_500 }),
        award({ n: 5, legalBasis: 'law-9', nature: 'works', price: 41_999 }),
        // Another legal basis, no price, no stated nature: never marked.
        award({ n: 6, legalBasis: 'pil-under', nature: 'supplies', price: 41_999 }),
        award({ n: 7, legalBasis: 'law-9', nature: 'supplies', price: null }),
        award({ n: 8, legalBasis: 'law-9', nature: null, price: 41_999 }),
        // At or above the limit, which the procedure does not allow: marked too.
        award({ n: 9, legalBasis: 'law-9', nature: 'supplies', price: 45_000 }),
      ]);

  it('marks a small procurement at 95% of the limit for its nature or above, and nothing else', async () => {
    await seed();
    const rows = await page({ sort: 'winner', direction: 'asc' });
    expect(rows.filter((row) => row.atLimit).map((row) => row.winnerName)).toEqual([
      'Paraugs 1',
      'Paraugs 3',
      'Paraugs 4',
      'Paraugs 9',
    ]);
  });

  it('is what the filter keeps, in the page and the count', async () => {
    await seed();
    expect(await found({ limit: true })).toEqual([
      'Paraugs 1',
      'Paraugs 3',
      'Paraugs 4',
      'Paraugs 9',
    ]);
    expect(await total({ limit: true })).toBe(4);
    expect(await total({ limit: true, priceMax: 50_000 })).toBe(3);
  });
});

describe('the filter "repeated single tenders"', () => {
  const buyer = '90000000001';
  const other = '90000000002';
  const one = { procedureType: 'open', offers: 1, authorityId: buyer } as const;

  it('keeps the single tenders of a buyer and a company that met in three procedures or more', async () => {
    await database()
      .insert(awards)
      .values([
        // Company 1 won three procedures with one tender from the buyer.
        award({ n: 1, company: 1, ...one, notice: 1 }),
        award({ n: 2, company: 1, ...one, notice: 2 }),
        award({ n: 3, company: 1, ...one, notice: 3 }),
        // The same company's contract with three tenders is not a single tender, so not listed.
        award({ n: 4, company: 1, ...one, offers: 3, notice: 4 }),
        // Company 2: two procedures with one tender, and two lots of one of them (counted once).
        award({ n: 5, company: 2, ...one, notice: 5 }),
        award({ n: 6, company: 2, ...one, notice: 6, procedure: 60 }),
        award({ n: 7, company: 2, ...one, notice: 7, procedure: 60 }),
        // Company 3: three single tenders, but from two buyers.
        award({ n: 8, company: 3, ...one, notice: 8 }),
        award({ n: 9, company: 3, ...one, notice: 9 }),
        award({ n: 10, company: 3, ...one, authorityId: other, notice: 10 }),
        // Company 4: three procedures with one tender, one of them without a call: two count.
        award({ n: 11, company: 4, ...one, notice: 11 }),
        award({ n: 12, company: 4, ...one, notice: 12 }),
        award({ n: 13, company: 4, ...one, procedureType: 'neg-wo-call', notice: 13 }),
      ]);
    expect(await found({ repeat: true })).toEqual(['Paraugs 1', 'Paraugs 2', 'Paraugs 3']);
    expect(await total({ repeat: true })).toBe(3);
    expect(await total({ repeat: true, authorityId: other })).toBe(0);
  });

  it('counts a procedure once, whatever number of notices it has', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, company: 1, ...one, notice: 1, procedure: 10 }),
        award({ n: 2, company: 1, ...one, notice: 2, procedure: 10 }),
        award({ n: 3, company: 1, ...one, notice: 3, procedure: 10 }),
        award({ n: 4, company: 1, ...one, notice: 4, procedure: 11 }),
      ]);
    expect(await total({ repeat: true })).toBe(0);
  });
});

describe('the filter "small purchases that add up"', () => {
  const buyer = '90000000001';
  const other = '90000000002';
  const small = { legalBasis: 'law-9', nature: 'services', authorityId: buyer } as const;

  it('keeps the small purchases of one buyer from one company in a year that reach the limit together', async () => {
    await database()
      .insert(awards)
      .values([
        // Company 1: 25,000 and 20,000 in 2026, each its own procedure: 45,000, past 42,000.
        award({ n: 1, company: 1, ...small, price: 25_000, notice: 1 }),
        award({ n: 2, company: 1, ...small, price: 20_000, notice: 2 }),
        // Company 2: 30,000 and 12,000 is exactly the limit.
        award({ n: 3, company: 2, ...small, price: 30_000, notice: 3 }),
        award({ n: 4, company: 2, ...small, price: 12_000, notice: 4 }),
        // Company 3: 41,000 and 1,000 are short only because they are two buyers.
        award({ n: 5, company: 3, ...small, price: 41_000, notice: 5 }),
        award({ n: 6, company: 3, ...small, authorityId: other, price: 1_000, notice: 6 }),
        // Company 4: two years.
        award({ n: 7, company: 4, ...small, price: 30_000, notice: 7 }),
        award({ n: 8, company: 4, ...small, price: 30_000, notice: 8, decided: '2025-06-01' }),
        // Company 5: works against goods, two limits.
        award({ n: 9, company: 5, ...small, price: 30_000, notice: 9 }),
        award({ n: 10, company: 5, ...small, nature: 'works', price: 30_000, notice: 10 }),
      ]);
    expect(await found({ split: true })).toEqual([
      'Paraugs 1',
      'Paraugs 2',
      'Paraugs 3',
      'Paraugs 4',
    ]);
    expect(await total({ split: true })).toBe(4);
    expect(await total({ split: true, authorityId: other })).toBe(0);
  });

  it('counts one procedure once, at its largest price, and needs two procedures', async () => {
    await database()
      .insert(awards)
      .values([
        // Three lots of one procedure repeating a price: one procedure, never 3 × 20,000.
        award({ n: 1, company: 1, ...small, price: 20_000, notice: 1, procedure: 10 }),
        award({ n: 2, company: 1, ...small, price: 20_000, notice: 2, procedure: 10 }),
        award({ n: 3, company: 1, ...small, price: 20_000, notice: 3, procedure: 10 }),
        // One procedure alone above the limit is the mark "at the limit"'s, not this one's.
        award({ n: 4, company: 2, ...small, price: 50_000, notice: 4 }),
      ]);
    expect(await total({ split: true })).toBe(0);
  });

  it('adds up only a price that is the contract’s own', async () => {
    const base = { company: 1, ...small, price: 25_000 } as const;
    await database()
      .insert(awards)
      .values([
        award({ n: 1, ...base, notice: 1 }),
        // A group's price, a framework agreement, a framework lot, another legal basis, no price.
        award({ n: 2, ...base, notice: 2, parties: 2 }),
        award({ n: 3, ...base, notice: 3, framework: true }),
        award({ n: 4, ...base, notice: 4, lotFramework: 'fa-wo-rc' }),
        award({ n: 5, ...base, notice: 5, legalBasis: 'pil-under' }),
        award({ n: 6, ...base, notice: 6, price: null }),
        award({ n: 7, ...base, notice: 7, nature: null }),
      ]);
    expect(await total({ split: true })).toBe(0);
  });
});

describe('the counts of the ready-made views', () => {
  it('are, in one request, the list’s own count of each view', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, legalBasis: 'law-9', nature: 'supplies', price: 41_999 }),
        award({ n: 2, procedureType: 'open', offers: 1, authorityId: '90000000001' }),
        award({ n: 3, procedureType: 'neg-wo-call', offers: 1 }),
        award({ n: 4, procedureType: 'open', offers: 3 }),
      ]);
    const counts = await loadViewCounts({ db: database() });
    for (const id of AWARD_VIEW_IDS) {
      expect(counts[id], id).toBe(await total(viewQuery({ id })));
    }
    expect(counts).toMatchObject({ single: 1, limit: 1, direct: 1, repeat: 0 });
  });
});
