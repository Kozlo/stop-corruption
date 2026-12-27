import 'server-only';
import { cacheLife, cacheTag } from 'next/cache';
import { AWARDS_CACHE_TAG } from '@/constants/awards';
import { getDb } from '@/lib/db';
import { selectAwards } from '@/services/awards';
import type { AwardRow, AwardsQuery } from '@/types/award';
import { searchedQuery } from '@/utils/searched-query';

/**
 * The first `limit` rows of a query, in its order: what the CSV download and
 * the feed read. The page in the query is ignored; both start at the first row.
 */
export const listAwardRows = async ({
  query,
  limit,
}: {
  query: AwardsQuery;
  limit: number;
}): Promise<AwardRow[]> => {
  // The seam for the browser checks, as in `listAwards`: dropped from every other build.
  if (process.env.AWARDS_SOURCE === 'e2e-fixtures') {
    const { fixtureAwardRows } = await import('@/services/awards-fixture');
    return fixtureAwardRows({ query, limit });
  }
  return selectAwards({ db: getDb(), query, limit, offset: 0 });
};

const cachedAwardRows = async ({
  query,
  limit,
}: {
  query: AwardsQuery;
  limit: number;
}): Promise<AwardRow[]> => {
  'use cache';
  cacheLife('minutes');
  cacheTag(AWARDS_CACHE_TAG);
  return listAwardRows({ query, limit });
};

/**
 * `listAwardRows`, cached as the list is (`getAwardsPage` in `awards.ts`): one
 * entry per query (its names as they are searched) and limit, expired by the daily
 * import's tag, and between imports up to the `minutes` profile old.
 */
export const getAwardRows = ({
  query,
  limit,
}: {
  query: AwardsQuery;
  limit: number;
}): Promise<AwardRow[]> => cachedAwardRows({ query: searchedQuery({ query }), limit });
