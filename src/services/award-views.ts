import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { AWARDS_CACHE_TAG, FIGURES_CACHE_LIFE } from '@/constants/awards';
import type { Database } from '@/lib/db';
import { getDb } from '@/lib/db';
import { countAwards } from '@/services/awards';
import type { ViewCounts } from '@/types/award-view';
import { viewQuery } from '@/utils/award-view';

/** The count of every view, each the list's own count for that view's query, in one request (one `batch`). */
export const loadViewCounts = async ({ db }: { db: Database }): Promise<ViewCounts> => {
  const [first, ...rest] = AWARD_VIEW_IDS.map((id) =>
    countAwards({ db, query: viewQuery({ id }) })
  );
  if (first === undefined) throw new Error('No views are defined');
  const answers = await db.batch([first, ...rest]);
  return Object.fromEntries(
    AWARD_VIEW_IDS.map((id, index) => [id, answers[index]?.[0]?.total ?? 0])
  ) as ViewCounts;
};

/**
 * `loadViewCounts`, kept for hours (`FIGURES_CACHE_LIFE`) in the cache every server
 * instance shares (`remote`), so a visit to the home page or "Red flags" seldom
 * wakes the database (Neon bills the time it is awake). The daily import expires it
 * with the tag; rows changed any other way show in a count within a day.
 */
export const getViewCounts = async (): Promise<ViewCounts> => {
  'use cache: remote';
  cacheLife(FIGURES_CACHE_LIFE);
  cacheTag(AWARDS_CACHE_TAG);
  // The seam for the browser checks, as in `listAwards`: dropped from every other build.
  if (process.env.AWARDS_SOURCE === 'e2e-fixtures') {
    const { listFixtureAwards } = await import('@/services/awards-fixture');
    return Object.fromEntries(
      AWARD_VIEW_IDS.map((id) => [id, listFixtureAwards({ query: viewQuery({ id }) }).total])
    ) as ViewCounts;
  }
  return loadViewCounts({ db: getDb() });
};
