import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { asc, eq, inArray } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Database } from '@/lib/db';
import { companies, companyReports } from '@/lib/schema';
import { reportsStore, saveReportsStatements } from '@/services/reports-store';
import { reportOf } from '@/test-support/import-fakes';
import { openTestDatabase } from '@/test-support/test-database';
import type { CompanyRecord, ReportsStore } from '@/types/import';

// The store's statements run on a real Postgres (PGlite) through Neon's own
// driver and `db.batch`: `src/test-support/test-database.ts` says how, and
// what that does not prove.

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

const store = (): ReportsStore => reportsStore({ db: database() });

const company = ({
  id,
  source = 'datastore',
}: {
  id: string;
  source?: CompanyRecord['source'];
}) => ({
  companyId: id,
  registered: null,
  closed: null,
  terminated: null,
  source,
});

const A = '40000000001';
const B = '40000000002';
const C = '40000000003';

const reportsIn = async (ids: string[]) =>
  database()
    .select()
    .from(companyReports)
    .where(inArray(companyReports.companyId, ids))
    .orderBy(asc(companyReports.companyId), asc(companyReports.periodEnd));

const checkedAt = async (id: string) => {
  const [row] = await database()
    .select({ at: companies.reportsCheckedAt })
    .from(companies)
    .where(eq(companies.companyId, id));
  return row?.at ?? null;
};

const LONG_AGO = new Date('2020-01-01T00:00:00Z');

describe('saving reports', () => {
  it('writes the rows as the contract has them, and saving the same answer twice leaves the same rows', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A }), company({ id: B })]);
    const answer = [
      reportOf({
        companyId: A,
        periodEnd: '2023-12-31',
        periodStart: '2023-01-01',
        statementId: 1,
      }),
      reportOf({
        companyId: A,
        periodEnd: '2024-06-30',
        periodStart: '2023-07-01',
        turnover: null,
      }),
      reportOf({ companyId: B, turnover: 1234567.89, employees: null, filed: null }),
    ];
    await store().saveReports({ ids: [A, B], reports: answer });
    const first = await reportsIn([A, B]);
    await store().saveReports({ ids: [A, B], reports: answer });
    expect(await reportsIn([A, B])).toEqual(first);
    expect(first).toEqual(
      [...answer].sort((x, y) =>
        `${x.companyId}${x.periodEnd}`.localeCompare(`${y.companyId}${y.periodEnd}`)
      )
    );
    expect(await checkedAt(A)).not.toBeNull();
  });

  it('removes a report the register no longer gives, and leaves companies outside the batch alone', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A }), company({ id: B })]);
    await store().saveReports({
      ids: [A, B],
      reports: [
        reportOf({ companyId: A }),
        reportOf({ companyId: A, periodEnd: '2023-12-31', periodStart: '2023-01-01' }),
        reportOf({ companyId: B }),
      ],
    });
    await store().saveReports({ ids: [A], reports: [reportOf({ companyId: A })] });
    expect((await reportsIn([A])).map((row) => row.periodEnd)).toEqual(['2024-12-31']);
    expect((await reportsIn([B])).map((row) => row.companyId)).toEqual([B]);
  });

  it('writes nothing for a company it was not asked about', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A }), company({ id: B })]);
    await store().saveReports({ ids: [A], reports: [reportOf({ companyId: B })] });
    expect(await reportsIn([B])).toEqual([]);
  });

  it('changes nothing when one statement of the batch fails: the old rows and the check time stay', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A })]);
    await store().saveReports({ ids: [A], reports: [reportOf({ companyId: A, statementId: 7 })] });
    const before = await checkedAt(A);
    const twice = [reportOf({ companyId: A }), reportOf({ companyId: A })];
    await expect(store().saveReports({ ids: [A], reports: twice })).rejects.toThrow();
    expect((await reportsIn([A])).map((row) => row.statementId)).toEqual([7]);
    expect(await checkedAt(A)).toEqual(before);
  });
});

describe('saving reports, the cases that lose data or fail', () => {
  it('keeps the stored reports of a company the answer has no statement for, and marks it checked', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A }), company({ id: B })]);
    await store().saveReports({
      ids: [A, B],
      reports: [reportOf({ companyId: A }), reportOf({ companyId: B })],
    });
    // The answer is empty for both (a resource being reloaded, say): nothing is deleted.
    await store().saveReports({ ids: [A, B], reports: [] });
    expect((await reportsIn([A, B])).map((row) => row.companyId)).toEqual([A, B]);
    // Only B has a statement now: A keeps its row, B's is replaced.
    await store().saveReports({
      ids: [A, B],
      reports: [reportOf({ companyId: B, periodEnd: '2025-12-31', periodStart: '2025-01-01' })],
    });
    expect((await reportsIn([A])).length).toBe(1);
    expect((await reportsIn([B])).map((row) => row.periodEnd)).toEqual(['2025-12-31']);
    expect(await checkedAt(A)).not.toBeNull();
  });

  it('succeeds for two saves of one company at once (the second does not fail on the primary key)', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A })]);
    const answer = [reportOf({ companyId: A, turnover: 5 })];
    const results = await Promise.allSettled([
      store().saveReports({ ids: [A], reports: answer }),
      store().saveReports({ ids: [A], reports: [reportOf({ companyId: A, turnover: 6 })] }),
    ]);
    expect(results.map((result) => result.status)).toEqual(['fulfilled', 'fulfilled']);
    expect(await reportsIn([A])).toHaveLength(1);
  });

  it('updates a row that is already there instead of failing on its key', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A })]);
    await database()
      .insert(companyReports)
      .values(reportOf({ companyId: A, turnover: 1, statementId: 1 }));
    // The delete of a concurrent save may have found nothing: the insert alone must win.
    const [, insert] = saveReportsStatements({
      db: database(),
      ids: [A],
      reports: [reportOf({ companyId: A, turnover: 2, statementId: 2 })],
    });
    await insert;
    expect((await reportsIn([A])).map((row) => [row.turnover, row.statementId])).toEqual([[2, 2]]);
  });

  it('marks companies checked without touching their reports', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A })]);
    await store().saveReports({ ids: [A], reports: [reportOf({ companyId: A })] });
    await store().markReportsChecked({ ids: [A] });
    expect(await reportsIn([A])).toHaveLength(1);
    expect(await checkedAt(A)).not.toBeNull();
  });
});

describe('the companies that are due', () => {
  it('leave out a company checked exactly at the cut-off, and take one a millisecond before it', async () => {
    const cut = new Date('2026-11-06T00:00:00.000Z');
    await database()
      .insert(companies)
      .values([
        { ...company({ id: A }), reportsCheckedAt: cut },
        { ...company({ id: B }), reportsCheckedAt: new Date(cut.getTime() - 1) },
      ]);
    expect(await store().reportsDue({ limit: 10, checkedBefore: cut })).toEqual([B]);
    expect(await store().countReportsDue({ checkedBefore: cut })).toBe(1);
  });

  it('come in the order of their ids when their check times are equal', async () => {
    const at = new Date('2026-09-01T00:00:00Z');
    await database()
      .insert(companies)
      .values([C, A, B].map((id) => ({ ...company({ id }), reportsCheckedAt: at })));
    expect(
      await store().reportsDue({ limit: 10, checkedBefore: new Date('2026-11-06T00:00:00Z') })
    ).toEqual([A, B, C]);
  });

  it('are never-checked first, then the longest unchecked, and never a company the register does not hold', async () => {
    await database()
      .insert(companies)
      .values([
        { ...company({ id: A }), reportsCheckedAt: new Date('2026-10-01T00:00:00Z') },
        { ...company({ id: B }), reportsCheckedAt: new Date('2026-09-01T00:00:00Z') },
        company({ id: C }),
        company({ id: '40000000004', source: 'none' }),
        { ...company({ id: '40000000005' }), reportsCheckedAt: new Date('2026-11-30T00:00:00Z') },
      ]);
    const checkedBefore = new Date('2026-11-06T00:00:00Z');
    expect(await store().reportsDue({ limit: 10, checkedBefore })).toEqual([C, B, A]);
    expect(await store().reportsDue({ limit: 2, checkedBefore })).toEqual([C, B]);
    expect(await store().countReportsDue({ checkedBefore })).toBe(3);
  });

  it('leave the list once saved, until their check is older than the cut-off', async () => {
    await database()
      .insert(companies)
      .values([company({ id: A }), company({ id: B })]);
    await store().saveReports({ ids: [A], reports: [] });
    expect(await store().reportsDue({ limit: 10, checkedBefore: LONG_AGO })).toEqual([B]);
    expect(
      await store().reportsDue({ limit: 10, checkedBefore: new Date(Date.now() + 60_000) })
    ).toEqual([B, A]);
    expect(await store().reportsDue({ limit: 0, checkedBefore: LONG_AGO })).toEqual([]);
  });
});
