import 'server-only';
import { IMPORT_BUDGET_MS, REPORTS_BATCH_SIZE, REPORTS_STALE_DAYS } from '@/constants/import';
import type { ReportsDeps, ReportsRun } from '@/types/import';
import { databaseStore } from '@/services/import-store';
import { datastoreReports } from '@/services/report-lookup';

const DAY_MS = 86_400_000;

const describe = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unknown error';

/** Reports asked for before this moment are due again. */
const staleBefore = ({ now }: { now: number }) => new Date(now - REPORTS_STALE_DAYS * DAY_MS);

/** One batch: the due ids, one lookup, one save. Returns null when none is due. */
const checkBatch = async ({
  deps,
  limit,
  checkedBefore,
}: {
  deps: ReportsDeps;
  limit: number;
  checkedBefore: Date;
}) => {
  const ids = await deps.store.reportsDue({ limit, checkedBefore });
  if (ids.length === 0) return null;
  const reports = await deps.reports.lookup({ ids });
  await deps.store.saveReports({ ids, reports });
  return { checked: ids.length, reports: reports.length };
};

/**
 * The annual reports of due companies, in batches of `REPORTS_BATCH_SIZE`,
 * until `limit` companies are checked, none is due, or `deps.now()` reaches
 * `until`. A batch is written whole or not at all: a lookup or a save that
 * fails is logged, leaves that batch as it was and ends the pass (the next one
 * asks again). Never throws.
 */
export const refreshReports = async ({
  deps,
  limit,
  until,
}: {
  deps: ReportsDeps;
  limit: number;
  until: number;
}): Promise<ReportsRun> => {
  const run: ReportsRun = { checked: 0, reports: 0, error: null };
  const checkedBefore = staleBefore({ now: deps.now() });
  try {
    while (run.checked < limit && deps.now() < until) {
      const size = Math.min(REPORTS_BATCH_SIZE, limit - run.checked);
      const batch = await checkBatch({ deps, limit: size, checkedBefore });
      if (batch === null) break;
      run.checked += batch.checked;
      run.reports += batch.reports;
    }
  } catch (error) {
    run.error = describe(error);
    console.warn(`Annual reports lookup failed, left for the next run: ${run.error}`);
  }
  return run;
};

const liveDeps = (): ReportsDeps => ({
  store: databaseStore(),
  reports: datastoreReports,
  now: Date.now,
});

/**
 * The first fill: batches of due companies until none is due or the import's
 * time budget is used. `left` is how many are still due after it.
 */
export const fillReports = async ({ deps = liveDeps() }: { deps?: ReportsDeps } = {}): Promise<
  ReportsRun & { left: number }
> => {
  const run = await refreshReports({
    deps,
    limit: Number.POSITIVE_INFINITY,
    until: deps.now() + IMPORT_BUDGET_MS,
  });
  const left = await deps.store.countReportsDue({
    checkedBefore: staleBefore({ now: deps.now() }),
  });
  return { ...run, left };
};
