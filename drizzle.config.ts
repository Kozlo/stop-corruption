import { defineConfig } from 'drizzle-kit';

// `yarn db:generate` reads the schema only and needs no database. The owner
// applies the migrations in `drizzle/` with DATABASE_URL set in their shell
// (`yarn drizzle-kit migrate`); no script here applies them.
const url = process.env.DATABASE_URL;

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/lib/schema.ts',
  out: './drizzle',
  strict: true,
  verbose: true,
  ...(url ? { dbCredentials: { url } } : {}),
});
