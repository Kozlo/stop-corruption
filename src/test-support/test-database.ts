import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { PGlite, ParserOptions, Transaction } from '@electric-sql/pglite';
import { neon, neonConfig } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { z } from 'zod';
import type { Database } from '@/lib/db';

/*
 * A real Postgres for a test: PGlite (Postgres compiled to WebAssembly, in
 * memory), with the migrations in `drizzle/` applied by Drizzle's migrator.
 *
 * The app's `Database` is Neon's HTTP driver, which has `db.batch` (one
 * transaction) and no interactive transaction. So the test gets that same
 * driver, built as `getDb` builds it, and only the network under it is
 * replaced: Neon's client sends each query, or a batch's queries, as one HTTP
 * request, and `neonConfig.fetchFunction` answers it from PGlite, a batch inside
 * one PGlite transaction. Values travel as text both ways, as they do over
 * Neon's HTTP API, and Neon's own client parses them.
 *
 * What it does not prove: anything about Neon's server (its Postgres version,
 * its HTTP API's limits, timeouts, two requests at the same time), or that the
 * answer's shape matches Neon's beyond the fields the client reads.
 *
 * PGlite is a dev dependency, which a file here may not import: the test
 * creates it, with the trigram extension the first migration enables:
 *
 *   import { PGlite } from '@electric-sql/pglite';
 *   import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
 *   const test = await openTestDatabase({ client: new PGlite({ extensions: { pg_trgm } }) });
 */

const MIGRATIONS = fileURLToPath(new URL('../../drizzle', import.meta.url));

const journalSchema = z.object({
  entries: z.array(z.object({ tag: z.string() }).loose()),
});

/** A copy of `drizzle/` that holds only the first `count` migrations, in a temporary folder. */
const migrationsUpTo = ({ count }: { count: number }): string => {
  const journal = JSON.parse(readFileSync(path.join(MIGRATIONS, 'meta/_journal.json'), 'utf8'));
  const entries = journalSchema.parse(journal).entries.slice(0, count);
  const folder = mkdtempSync(path.join(tmpdir(), 'migrations-'));
  mkdirSync(path.join(folder, 'meta'));
  writeFileSync(path.join(folder, 'meta/_journal.json'), JSON.stringify({ ...journal, entries }));
  for (const { tag } of entries) {
    copyFileSync(path.join(MIGRATIONS, `${tag}.sql`), path.join(folder, `${tag}.sql`));
  }
  return folder;
};

const querySchema = z.object({ query: z.string(), params: z.array(z.string().nullable()) });
const bodySchema = z.union([z.object({ queries: z.array(querySchema) }), querySchema]);
type Query = z.infer<typeof querySchema>;

/** Every type the database knows, read as the text Postgres sends: Neon's client parses it. */
const asText = ({ client }: { client: PGlite }): ParserOptions =>
  Object.fromEntries(Object.keys(client.parsers).map((type) => [type, (value: string) => value]));

const run = async ({
  client,
  tx,
  query,
}: {
  client: PGlite;
  tx: PGlite | Transaction;
  query: Query;
}) => {
  const result = await tx.query<unknown[]>(query.query, query.params, {
    rowMode: 'array',
    parsers: asText({ client }),
  });
  return {
    command: '',
    fields: result.fields.map(({ name, dataTypeID }) => ({ name, dataTypeID })),
    rows: result.rows,
    rowCount: result.affectedRows ?? result.rows.length,
  };
};

/** Neon's HTTP API, answered by PGlite: one query, or a batch in one transaction. */
const answer = async ({ client, body }: { client: PGlite; body: unknown }) => {
  const request = bodySchema.parse(body);
  if (!('queries' in request)) return run({ client, tx: client, query: request });
  const results = await client.transaction(async (tx) => {
    const done = [];
    for (const query of request.queries) done.push(await run({ client, tx, query }));
    return done;
  });
  return { results };
};

const databases = new Map<string, PGlite>();

const requestSchema = z.object({
  body: z.string(),
  headers: z.object({ 'Neon-Connection-String': z.string() }).loose(),
});

/** What Neon's client gets for `fetch(url, init)`: finds the database by the name in the connection string. */
const neonFetch = async ({ init }: { init: unknown }): Promise<Response> => {
  const { body, headers } = requestSchema.parse(init);
  const name = new URL(headers['Neon-Connection-String']).pathname;
  const client = databases.get(name);
  if (client === undefined)
    return Response.json({ message: `No test database ${name}` }, { status: 400 });
  try {
    return Response.json(await answer({ client, body: JSON.parse(body) }));
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return Response.json({ message }, { status: 400 });
  }
};

/** Applies the migrations in `drizzle/`, all of them or the first `count`; only those not applied yet run. */
export const applyMigrations = async ({ client, count }: { client: PGlite; count?: number }) => {
  const migrationsFolder = count === undefined ? MIGRATIONS : migrationsUpTo({ count });
  await migrate(drizzlePglite({ client }), { migrationsFolder });
};

let opened = 0;

/**
 * The app's `Database` over a PGlite instance, with the migrations applied
 * (all, or the first `migrations`). `reset()` empties every table of the app.
 */
export const openTestDatabase = async ({
  client,
  migrations,
}: {
  client: PGlite;
  migrations?: number;
}): Promise<{ db: Database; reset: () => Promise<void> }> => {
  opened += 1;
  const name = `/test_${opened}_${process.pid}`;
  databases.set(name, client);
  neonConfig.fetchFunction = (_url: string, init: unknown) => neonFetch({ init });
  await applyMigrations({ client, count: migrations });
  const db = drizzleNeon({ client: neon(`postgresql://test:test@test-database.invalid${name}`) });
  const reset = async () => {
    const { rows } = await client.query<{ name: string }>(
      "select tablename as name from pg_tables where schemaname = 'public'"
    );
    if (rows.length === 0) return;
    await client.exec(`truncate ${rows.map((row) => `"${row.name}"`).join(', ')}`);
  };
  return { db, reset };
};
