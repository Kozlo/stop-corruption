import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { asc } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Database } from '@/lib/db';
import { awards, companies } from '@/lib/schema';
import { importDay } from '@/services/import';
import { databaseStore } from '@/services/import-store';
import { depsOf, feedOf, notices, registerOf } from '@/test-support/import-fakes';
import { openTestDatabase } from '@/test-support/test-database';

// The import's own statements on a real Postgres (PGlite) through Neon's
// driver: `import-store.test.ts` checks them as text, this runs them.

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

const importFiles = async (files: Record<string, string>) => {
  const feed = feedOf(
    Object.fromEntries(Object.entries(files).map(([day, name]) => [day, notices({ name })]))
  );
  const deps = depsOf({ store: databaseStore({ db: database() }), feed, register: registerOf([]) });
  for (const day of Object.keys(files)) await importDay({ day, deps });
};

const allAwards = () => database().select().from(awards).orderBy(asc(awards.id));

describe('a day written to Postgres', () => {
  it('stores every row with its parties, and reading the day again changes nothing', async () => {
    await importFiles({ '2023-12-25': '25-12-2023' });
    const first = await allAwards();
    expect(first.length).toBeGreaterThan(0);
    const second = first.find((row) => row.id.endsWith(':1'));
    const group = first.filter(
      (row) => row.id.replace(/:\d+$/, '') === second?.id.replace(/:1$/, '')
    );
    expect(group.map((row) => row.parties)).toEqual([2, 2]);
    expect(first.every((row) => row.current)).toBe(true);
    await importFiles({ '2023-12-25': '25-12-2023' });
    expect(await allAwards()).toEqual(first);
    // Asked and not found in the (empty) register: stored as none, never asked for reports.
    const stored = await database().select({ source: companies.source }).from(companies);
    expect(stored.length).toBeGreaterThan(0);
    expect(stored.every((row) => row.source === 'none')).toBe(true);
  });

  it('sets the rows of a corrected notice to not current, a day or a year later', async () => {
    // 05-05-2025 holds v1 and its correction v2; 10-01-2026 holds v3, which corrects v2.
    await importFiles({ '2025-05-05': '05-05-2025', '2026-01-10': '10-01-2026' });
    const rows = await allAwards();
    const byNotice = (id: string) =>
      rows.filter((row) => row.noticeId === id).map((row) => row.current);
    for (const replaced of [
      'a15a2e39-f3be-4a57-9872-f30875493f9e',
      '0cc48dbd-4b1a-45d3-9596-f5cc915e9e1a',
    ]) {
      expect(byNotice(replaced).length).toBeGreaterThan(0);
      expect(byNotice(replaced)).not.toContain(true);
    }
    expect(byNotice('8a58bcb1-5a43-448c-9743-c1dc4809d128')).toContain(true);
  });
});
