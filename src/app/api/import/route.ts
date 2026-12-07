import { revalidateTag } from 'next/cache';
import { AWARDS_CACHE_TAG } from '@/constants/awards';
import { readCronSecret } from '@/lib/env';
import { runImport } from '@/services/import';
import { isBearerToken } from '@/utils/bearer-token';
import { planDays } from '@/utils/plan-days';

/** A week of days takes about a minute; a long range is cut by the service's own budget. */
export const maxDuration = 300;

const NO_STORE = { 'Cache-Control': 'no-store' };

/**
 * The daily import. Vercel's cron sends `Authorization: Bearer <CRON_SECRET>`;
 * without that secret set, or with another, the answer is 401 and nothing is
 * read. No parameters: yesterday (Riga time) and the six days before.
 * `?date=yyyy-mm-dd`, or `?from=&to=` (at most 62 days). `&force=1` reads
 * each day again even when its file has not changed (no ETag is sent); any
 * other value of `force` is the same as none.
 */
export const GET = async (request: Request): Promise<Response> => {
  const header = request.headers.get('authorization');
  if (!isBearerToken({ header, secret: readCronSecret() })) {
    return Response.json({ error: 'Unauthorized' }, { status: 401, headers: NO_STORE });
  }
  const search = new URL(request.url).searchParams;
  const plan = planDays({
    params: { date: search.get('date'), from: search.get('from'), to: search.get('to') },
    now: Date.now(),
  });
  if ('error' in plan) {
    return Response.json({ error: plan.error }, { status: 400, headers: NO_STORE });
  }
  // The pages read the awards through cached functions (`getAwardsPage`): the first visit
  // after the tag is expired is still served the old entry while a new one is made. Expired
  // whenever the import started, also when it throws (a day may already be written, and the
  // function may be killed after writing): `finally` expires and the error goes on as before.
  const force = search.get('force') === '1';
  const report = await runImport({ days: plan.days, force }).finally(() =>
    revalidateTag(AWARDS_CACHE_TAG, 'max')
  );
  const failed = report.days.filter((day) => day.status === 'failed');
  for (const day of failed) console.error(`Import of ${day.day} failed: ${day.error ?? 'unknown'}`);
  // A failed day is a failed run: the cron log must not show it as a success.
  return Response.json(report, { status: failed.length > 0 ? 500 : 200, headers: NO_STORE });
};
