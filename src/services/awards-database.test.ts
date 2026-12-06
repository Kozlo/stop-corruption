import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Database } from '@/lib/db';
import { awards, companyReports } from '@/lib/schema';
import { countAwards, selectAwardsPage } from '@/services/awards';
import { openTestDatabase } from '@/test-support/test-database';
import type { AwardRow, AwardsQuery } from '@/types/award';

// The list's SQL on a real Postgres (PGlite), through Neon's own driver:
// `src/test-support/test-database.ts` says how, and what that does not prove.
// The companies are made up (numbers like 40000000001).

const client = new PGlite({ extensions: { pg_trgm } });
const test: { db?: Database; reset?: () => Promise<void> } = {};

beforeAll(async () => {
  Object.assign(test, await openTestDatabase({ client }));
}, 30_000);

beforeEach(async () => {
  await test.reset?.();
});

afterAll(async () => {
  await client.close();
});

const database = (): Database => {
  if (test.db === undefined) throw new Error('The test database is not open');
  return test.db;
};

const ALL: AwardsQuery = { authority: '', winner: '', sort: 'decided', direction: 'desc', page: 1 };

const company = (n: number): string => `4000000${String(n).padStart(4, '0')}`;

interface Fields {
  n: number;
  company?: number;
  price?: number | null;
  decided?: string | null;
  parties?: number;
  framework?: boolean;
}

const award = (fields: Fields) => ({
  id: `00000000-0000-0000-0000-${String(fields.n).padStart(12, '0')}:1:1:${fields.n}:0`,
  noticeId: '00000000-0000-0000-0000-000000000001',
  noticeType: 'competition-result',
  day: '2026-06-01',
  decided: fields.decided === undefined ? '2026-06-01' : fields.decided,
  buyerKind: 'public' as const,
  winnerName: `Paraugs ${fields.n}`,
  winnerSearch: `paraugs ${fields.n}`,
  winnerCompanyId: company(fields.company ?? fields.n),
  winnerKind: 'company' as const,
  price: fields.price === undefined ? 1000 : fields.price,
  framework: fields.framework ?? false,
  cancelled: false,
  current: true,
  parties: fields.parties ?? 1,
});

const report = ({
  company: n,
  end,
  turnover,
  employees = 5,
}: {
  company: number;
  end: string;
  turnover: number | null;
  employees?: number;
}) => ({
  companyId: company(n),
  periodStart: `${Number(end.slice(0, 4))}-01-01`,
  periodEnd: end,
  turnover,
  employees,
  statementId: Number(`${n}${end.slice(0, 4)}`),
});

const page = async (changes: Partial<AwardsQuery> = {}): Promise<AwardRow[]> => {
  const db = database();
  const query = { ...ALL, ...changes };
  return selectAwardsPage({ db, query, page: 1 });
};

const total = async (changes: Partial<AwardsQuery> = {}): Promise<number> => {
  const db = database();
  const [{ total: found } = { total: 0 }] = await countAwards({
    db,
    query: { ...ALL, ...changes },
  });
  return found;
};

const ids = (rows: AwardRow[]): string[] => rows.map((row) => row.winnerName ?? '');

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
