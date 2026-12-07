import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Database } from '@/lib/db';
import { awards } from '@/lib/schema';
import { importDay } from '@/services/import';
import { databaseStore } from '@/services/import-store';
import { depsOf, feedOf } from '@/test-support/import-fakes';
import { ALL_FACTS, ALL_FACTS_READ, noticeWith } from '@/test-support/notice-builder';
import { applyMigrations, openTestDatabase } from '@/test-support/test-database';

// A row imported before migration 0004 has no side facts. Reading its day
// again after the migration writes them on the conflict path, and leaves
// `current` as it was.

const client = new PGlite({ extensions: { pg_trgm } });
const test: { db?: Database } = {};

// The four migrations before 0004.
const BEFORE_FACTS = 4;

beforeAll(async () => {
  Object.assign(test, await openTestDatabase({ client, migrations: BEFORE_FACTS }));
}, 30_000);

afterAll(async () => {
  await client.close();
});

const database = (): Database => {
  if (test.db === undefined) throw new Error('The test database is not open');
  return test.db;
};

const NOTICE = noticeWith({ party: { name: 'X', companyId: '40000000001' }, ...ALL_FACTS });
const ROW_ID = `${NOTICE.identifier}:1:2:3:0`;

/** The row as the code before 0004 wrote it, replaced by a later notice (not current). */
const insertOldRow = () =>
  client.query(
    `insert into awards (id, notice_id, notice_type, day, buyer_kind, winner_kind, framework, cancelled, current)
     values ($1, $2, 'pil-award', '2025-02-04', 'public', 'company', false, false, false)`,
    [ROW_ID, NOTICE.identifier]
  );

describe('a day read again after migration 0004', () => {
  it('fills the side facts of the row that was there, and keeps it not current', async () => {
    await insertOldRow();
    await applyMigrations({ client });
    const row = () => database().select().from(awards).where(eq(awards.id, ROW_ID));
    const [before] = await row();
    expect(before).toMatchObject({ procedureType: null, contractEnd: null, priceOnly: null });

    const feed = feedOf({ '2025-02-04': { kind: 'notices', notices: [NOTICE], etag: '"e"' } });
    const deps = depsOf({ store: databaseStore({ db: database() }), feed });
    const report = await importDay({ day: '2025-02-04', deps, force: true });
    expect(report.status).toBe('imported');

    const after = await row();
    expect(after).toHaveLength(1);
    expect(after[0]).toMatchObject({ ...ALL_FACTS_READ, offers: 1, price: 1000, current: false });
  });
});
