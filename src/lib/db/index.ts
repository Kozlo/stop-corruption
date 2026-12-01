import 'server-only';
import { neon } from '@neondatabase/serverless';
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http';
import { requireEnv } from '@/lib/env';

/**
 * Neon over HTTP: one request per query, nothing to open or close, and no
 * interactive transactions (`db.transaction()` throws). Several statements
 * that must succeed together go in one `db.batch([...])`, which Neon runs as
 * one transaction.
 */
export type Database = NeonHttpDatabase;

const connection: { db?: Database } = {};

/**
 * The database, created on first use: importing this file needs no
 * `DATABASE_URL`, so the build runs without one. Throws with the variable's
 * name when it is not set.
 */
export const getDb = (): Database => {
  connection.db ??= drizzle({ client: neon(requireEnv({ name: 'DATABASE_URL' })) });
  return connection.db;
};
