import 'server-only';
import { eq, max } from 'drizzle-orm';
import { cacheLife, cacheTag } from 'next/cache';
import { AWARDS_CACHE_TAG, FIGURES_CACHE_LIFE } from '@/constants/awards';
import { getDb, type Database } from '@/lib/db';
import { importDays } from '@/lib/schema';
import { todayInRiga } from '@/utils/data-freshness';

/**
 * The latest day whose notices are in. Only `imported` is stored: a day the
 * feed answered 304 for keeps its `imported` row (`unchanged` is only a
 * report), and `missing` and `failed` are not data.
 */
export const selectLastImportedDay = ({ db }: { db: Database }) =>
  db
    .select({ day: max(importDays.day) })
    .from(importDays)
    .where(eq(importDays.status, 'imported'));

/** The last day imported, `yyyy-mm-dd`, or `null` before the first import. */
export const lastImportedDay = async (): Promise<string | null> => {
  // The seam for the browser checks (see `listAwards`): the day before today, so the page is fresh.
  if (process.env.AWARDS_SOURCE === 'e2e-fixtures') {
    return todayInRiga({ now: new Date(Date.now() - 86_400_000) });
  }
  const [row] = await selectLastImportedDay({ db: getDb() });
  return row?.day ?? null;
};

/**
 * `lastImportedDay`, kept for hours in the shared cache (see `getViewCounts`):
 * tagged with the awards' tag, so the import that adds a day expires it.
 */
export const getLastImportedDay = async (): Promise<string | null> => {
  'use cache: remote';
  cacheLife(FIGURES_CACHE_LIFE);
  cacheTag(AWARDS_CACHE_TAG);
  return lastImportedDay();
};
