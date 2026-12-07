import { revalidateTag } from 'next/cache';
import { AWARDS_CACHE_TAG } from '@/constants/awards';
import { readCronSecret } from '@/lib/env';
import { fillReports } from '@/services/company-reports';
import { isBearerToken } from '@/utils/bearer-token';

/** The fill stops at the import's own time budget, well inside this. */
export const maxDuration = 300;

const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * The first fill of the winners' annual reports, called by hand (not by the
 * cron) until `left` is 0. The same check as the import: `Authorization:
 * Bearer <CRON_SECRET>`, else 401 and nothing is read. Answers `{ checked,
 * reports, left }`; when a lookup failed it also says why, with status 500
 * (the batches before it are saved, and calling again goes on).
 */
export const GET = async (request: Request): Promise<Response> => {
  if (!isBearerToken({ header: request.headers.get('authorization'), secret: readCronSecret() })) {
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE });
  }
  // Expired whenever the fill started, also when it throws: a batch may already be written.
  const { checked, reports, left, error } = await fillReports().finally(() =>
    revalidateTag(AWARDS_CACHE_TAG, 'max')
  );
  if (error !== null) console.error(`Annual reports fill stopped: ${error}`);
  return Response.json(
    { checked, reports, left, ...(error === null ? {} : { error }) },
    { status: error === null ? 200 : 500, headers: NO_STORE }
  );
};
