// Applies the migrations in `drizzle/` that the database does not have yet. For
// the owner to run (README, "Migrations and the first fill"): the only database
// is production's.
//
//   yarn db:migrate
//
// The address is `DATABASE_URL`: the shell's, else the one in `.env.local`, else
// the one in `.env`. The app's pooled address is fine: Neon's direct host is
// worked out from it. It says where it connects (never the password) and which
// migrations are waiting, then applies them in one transaction: all or none.
//
// It does what `drizzle-kit migrate` does, with the same function and the same
// record of what was applied (`drizzle.__drizzle_migrations`), but drizzle-kit
// 0.31 exits with code 1 and no reason when it fails, whatever the cause. This
// prints the reason.
//
// Exit codes: 0 applied or nothing to apply, 1 the database refused or did not
// answer, 2 no usable address.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { migrate } from 'drizzle-orm/neon-serverless/migrator';
import { databaseAddress, describeFailure, pendingMigrations } from '../src/utils/migration-run.ts';

const inRepo = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

const MIGRATIONS = inRepo('drizzle');

/** The variables of a file at the top of the repo; none when there is no such file. */
const readEnvFile = (name) => {
  const path = inRepo(name);
  return { name, variables: existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {} };
};

/** When the newest applied migration was made; null for a database that has none. */
const readLastApplied = async ({ pool }) => {
  const table = await pool.query(`select to_regclass('drizzle.__drizzle_migrations') as "name"`);
  if (table.rows[0].name === null) return null;
  const last = await pool.query(
    'select max(created_at) as "when" from drizzle.__drizzle_migrations'
  );
  return last.rows[0].when === null ? null : Number(last.rows[0].when);
};

const applyPending = async ({ pool }) => {
  const { entries } = JSON.parse(readFileSync(`${MIGRATIONS}/meta/_journal.json`, 'utf8'));
  const pending = pendingMigrations({ entries, lastApplied: await readLastApplied({ pool }) });
  if (pending.length === 0) {
    console.log('Nothing to apply: the database has every migration.');
    return;
  }
  console.log(`Applying ${pending.join(', ')} …`);
  await migrate(drizzle(pool), { migrationsFolder: MIGRATIONS });
  console.log('Done.');
};

const main = async () => {
  const shell = { name: 'the shell', variables: process.env };
  const address = databaseAddress({
    sources: [shell, readEnvFile('.env.local'), readEnvFile('.env')],
  });
  if ('problem' in address) {
    console.error(`migrate: ${address.problem}`);
    return 2;
  }
  console.log(`Database ${address.database} on ${address.host} (DATABASE_URL in ${address.from})`);
  const pool = new Pool({ connectionString: address.url, max: 1 });
  // A connection that drops while idle is reported here; without a listener it would end the process with a stack trace.
  pool.on('error', () => undefined);
  try {
    await applyPending({ pool });
    return 0;
  } catch (error) {
    console.error('migrate: failed. The migrations run in one transaction: none is half applied.');
    for (const line of describeFailure({ error, url: address.url })) console.error(`  ${line}`);
    return 1;
  } finally {
    await pool.end();
  }
};

process.exitCode = await main();
