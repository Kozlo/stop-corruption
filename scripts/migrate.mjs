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
// answer, or an older migration was left out, 2 no usable address.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { parseEnv } from 'node:util';
import { Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import { migrate } from 'drizzle-orm/neon-serverless/migrator';
import { databaseAddress, describeFailure, migrationPlan } from '../src/utils/migration-run.ts';

const inRepo = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

const MIGRATIONS = inRepo('drizzle');

/** The variables of a file at the top of the repo; none when there is no such file. */
const readEnvFile = (name) => {
  const path = inRepo(name);
  return {
    name,
    isFile: true,
    variables: existsSync(path) ? parseEnv(readFileSync(path, 'utf8')) : {},
  };
};

/** When each applied migration was made; none for a database that has no record yet. */
const readApplied = async ({ pool }) => {
  const table = await pool.query(`select to_regclass('drizzle.__drizzle_migrations') as "name"`);
  if (table.rows[0].name === null) return [];
  const applied = await pool.query('select created_at as "when" from drizzle.__drizzle_migrations');
  return applied.rows.map(({ when }) => Number(when));
};

/** Applies what is waiting; false, with nothing applied, when an older migration was left out. */
const applyPending = async ({ pool }) => {
  const { entries } = JSON.parse(readFileSync(`${MIGRATIONS}/meta/_journal.json`, 'utf8'));
  const { pending, passedOver } = migrationPlan({ entries, applied: await readApplied({ pool }) });
  if (passedOver.length > 0) {
    console.error(
      `migrate: stopped, nothing was applied. The database has no record of ${passedOver.join(', ')} and has a newer one, so Drizzle would leave it out.`
    );
    return false;
  }
  if (pending.length === 0) {
    console.log('Nothing to apply: the database has every migration.');
    return true;
  }
  console.log(`Applying ${pending.join(', ')} …`);
  await migrate(drizzle(pool), { migrationsFolder: MIGRATIONS });
  console.log('Done.');
  return true;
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
  // A dropped connection is also an event, on the pool while idle and on the client while in use. Without a
  // listener it ends the process before the failed query is reported below.
  pool.on('error', () => undefined);
  pool.on('connect', (client) => client.on('error', () => undefined));
  try {
    return (await applyPending({ pool })) ? 0 : 1;
  } catch (error) {
    console.error('migrate: failed. The migrations run in one transaction: none is half applied.');
    for (const line of describeFailure({ error, url: address.url })) console.error(`  ${line}`);
    return 1;
  } finally {
    await pool.end();
  }
};

process.exitCode = await main();
