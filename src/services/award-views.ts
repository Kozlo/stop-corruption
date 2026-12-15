import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { AWARDS_CACHE_TAG } from '@/constants/awards';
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
 * `loadViewCounts`, cached as the list is (`getAwardsPage` in `awards.ts`): the
 * daily import expires it with the tag, and between imports a count can be up
 * to the `minutes` profile old.
 */
export const getViewCounts = async (): Promise<ViewCounts> => {
  'use cache';
  cacheLife('minutes');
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
