import { defineConfig } from 'drizzle-kit';

// `yarn db:generate` reads the schema only and needs no database. No script
// here applies a migration: the owner does, from the shell, with Neon's
// DIRECT address (the host without `-pooler`). The pooled address goes
// through PgBouncer in transaction mode, which is not for migrations
// (Neon's "Connection pooling" page).
//
//   DATABASE_URL='postgresql://…@ep-….neon.tech/…?sslmode=require' yarn drizzle-kit migrate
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
