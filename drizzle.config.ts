import { defineConfig } from 'drizzle-kit';

// `yarn db:generate` reads the schema only and needs no database. The owner
// applies the migrations with `yarn db:migrate` (`scripts/migrate.mjs`), which
// does not read this file. `drizzle-kit migrate` does the same work and keeps the
// same record, but it fails without saying why, and it needs Neon's DIRECT
// address (the host without `-pooler`) in the shell: the pooled address goes
// through PgBouncer in transaction mode, which is not for migrations (Neon's
// "Connection pooling" page).
//
// drizzle-kit 0.31 picks its driver from what is installed: with no `pg`,
// `postgres` or `@vercel/postgres` here it uses `@neondatabase/serverless`'s
// Pool over a WebSocket (it bundles `ws`). It also loads a `.env` file if one
// exists, without overriding a variable the shell sets.
const url = process.env.DATABASE_URL;

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/lib/schema.ts',
  out: './drizzle',
  strict: true,
  verbose: true,
  ...(url ? { dbCredentials: { url } } : {}),
});
