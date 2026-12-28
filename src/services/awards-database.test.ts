import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { awards, companyReports } from '@/lib/schema';
import { openTestDatabase } from '@/test-support/test-database';
import type { AwardsQuery } from '@/types/award';
import {
  award,
  database,
  ids,
  page,
  report,
  total,
  testState,
} from '@/test-support/awards-database-kit';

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

describe('the one search field', () => {
  it('finds a row by its buyer or by its winner, and counts the same rows', async () => {
    await database()
      .insert(awards)
      .values([award({ n: 1, authorityId: '90000000001' }), award({ n: 2 })]);
    expect(ids(await page({ name: 'PIRCEJS 9000' }))).toEqual(['Paraugs 1']);
    expect(ids(await page({ name: 'PARAUGS 2' }))).toEqual(['Paraugs 2']);
    // As the site shows a name: with the short legal form and in quotes.
    expect(ids(await page({ name: 'SIA "Paraugs 2"' }))).toEqual(['Paraugs 2']);
    expect(ids(await page({ winner: 'Paraugs 2, SIA' }))).toEqual(['Paraugs 2']);
    expect(await total({ name: 'pircējs' })).toBe(1);
  });
});

describe('the report of a row', () => {
  it('is the last one that ended before the decision day, not an older or a later one', async () => {
    await database()
      .insert(awards)
      .values(award({ n: 1, decided: '2026-06-01' }));
    await database()
      .insert(companyReports)
      .values([
        report({ company: 1, end: '2023-12-31', turnover: 100 }),
        report({ company: 1, end: '2025-12-31', turnover: 2000 }),
        report({ company: 1, end: '2026-12-31', turnover: 99999 }),
      ]);
    const [row] = await page();
    expect(row).toMatchObject({
      reportPeriodStart: '2025-01-01',
      reportPeriodEnd: '2025-12-31',
      turnover: 2000,
      employees: 5,
      comparable: true,
    });
  });

  it('is none when the decision day is unknown or no report ended before it', async () => {
    await database()
      .insert(awards)
      .values([award({ n: 1, decided: null }), award({ n: 2 })]);
    await database()
      .insert(companyReports)
      .values([
        report({ company: 1, end: '2025-12-31', turnover: 100 }),
        report({ company: 2, end: '2026-06-01', turnover: 100 }),
      ]);
    const rows = await page();
    expect(rows.map((row) => [row.turnover, row.reportPeriodEnd, row.comparable])).toEqual([
      [null, null, false],
      [null, null, false],
    ]);
  });

  it('gives the figures but is not comparable when it ended more than 24 months before', async () => {
    await database()
      .insert(awards)
      .values(award({ n: 1, decided: '2026-06-01' }));
    await database()
      .insert(companyReports)
      .values(report({ company: 1, end: '2023-12-31', turnover: 500 }));
    const [row] = await page();
    expect(row).toMatchObject({ turnover: 500, comparable: false });
    expect(await total({ share: 'half' })).toBe(0);
  });

  it('is comparable at exactly 24 months', async () => {
    await database()
      .insert(awards)
      .values(award({ n: 1, decided: '2026-06-01' }));
    await database()
      .insert(companyReports)
      .values(report({ company: 1, end: '2024-06-01', turnover: 500 }));
    expect((await page())[0]?.comparable).toBe(true);
  });

  it('is not comparable for a group, a framework agreement, a row with no price or a negative turnover', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, parties: 2 }),
        award({ n: 2, framework: true, price: null }),
        award({ n: 3, price: null }),
        award({ n: 4 }),
      ]);
    await database()
      .insert(companyReports)
      .values(
        [1, 2, 3, 4].map((n) =>
          report({ company: n, end: '2025-12-31', turnover: n === 4 ? -50 : 10 })
        )
      );
    const rows = await page({ sort: 'winner', direction: 'asc' });
    expect(rows.map((row) => row.comparable)).toEqual([false, false, false, false]);
    expect(rows.map((row) => row.turnover)).toEqual([10, 10, 10, -50]);
    for (const share of ['half', 'whole', 'double'] as const) {
      expect(await total({ share })).toBe(0);
    }
  });
});

describe('the share filter', () => {
  const seed = async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, price: 1000 }), // equal to the turnover
        award({ n: 2, price: 600 }), // 0.6 of it
        award({ n: 3, price: 2500 }), // 2.5 times
        award({ n: 4, price: 100 }), // 0.1
        award({ n: 5, price: 1000 }), // turnover 0
        award({ n: 6, price: 5000, parties: 2 }),
        award({ n: 7, price: null, framework: true }),
        award({ n: 8, price: 5000 }), // no report
      ]);
    await database()
      .insert(companyReports)
      .values([
        report({ company: 1, end: '2025-12-31', turnover: 1000 }),
        report({ company: 2, end: '2025-12-31', turnover: 1000 }),
        report({ company: 3, end: '2025-12-31', turnover: 1000 }),
        report({ company: 4, end: '2025-12-31', turnover: 1000 }),
        report({ company: 5, end: '2025-12-31', turnover: 0 }),
        report({ company: 6, end: '2025-12-31', turnover: 100 }),
        report({ company: 7, end: '2025-12-31', turnover: 100 }),
      ]);
  };

  const names = async (share: AwardsQuery['share']) =>
    ids(await page({ share, sort: 'winner', direction: 'asc' }));

  it('matches a price equal to the turnover for "whole" and not for "double"', async () => {
    await seed();
    expect(await names('whole')).toEqual(['Paraugs 1', 'Paraugs 3', 'Paraugs 5']);
    expect(await names('double')).toEqual(['Paraugs 3', 'Paraugs 5']);
  });

  it('matches at least half for "half"', async () => {
    await seed();
    expect(await names('half')).toEqual(['Paraugs 1', 'Paraugs 2', 'Paraugs 3', 'Paraugs 5']);
  });

  it('never matches a group, a framework agreement or a row with no report, and a turnover of 0 matches all three', async () => {
    await seed();
    for (const share of ['half', 'whole', 'double'] as const) {
      const found = await names(share);
      expect(found).not.toContain('Paraugs 6');
      expect(found).not.toContain('Paraugs 7');
      expect(found).not.toContain('Paraugs 8');
      expect(found).toContain('Paraugs 5');
    }
  });

  it('counts the same rows as the page lists', async () => {
    await seed();
    for (const share of ['half', 'whole', 'double'] as const) {
      expect(await total({ share })).toBe((await names(share)).length);
    }
    expect(await total()).toBe(8);
  });
});
