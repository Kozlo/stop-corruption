import 'server-only';
import {
  IMPORT_BUDGET_MS,
  MAX_ERROR_LENGTH,
  REPORTS_BATCH_SIZE,
  REPORTS_STALE_DAYS,
} from '@/constants/import';
import type { CompanyReport, ReportsDeps, ReportsRun } from '@/types/import';
import { databaseStore } from '@/services/import-store';
import { datastoreReports } from '@/services/report-lookup';

const DAY_MS = 86_400_000;

/**
 * A failure as a short text: the cause's message when there is one (the
 * database driver's own error wraps the statement with all its values around
 * it), cut at `MAX_ERROR_LENGTH`.
 */
const describe = (error: unknown): string => {
  const cause = error instanceof Error ? error.cause : undefined;
  const source = cause instanceof Error ? cause : error;
  const message = source instanceof Error ? source.message : 'Unknown error';
  return message.slice(0, MAX_ERROR_LENGTH);
};

/** Reports asked for before this moment are due again. */
const staleBefore = ({ now }: { now: number }) => new Date(now - REPORTS_STALE_DAYS * DAY_MS);

/**
 * A batch whose save failed, company by company: each saved on its own. A
 * company whose own save fails is marked as checked (its stored reports stay as
 * they were, and it is not asked for again until it is due) and its id logged,
 * so one statement the database refuses cannot hold the queue. It is a request
 * per company, so it stops when `deps.now()` reaches `until`: the companies
 * not reached stay due.
 */
const saveOneByOne = async ({
  deps,
  ids,
  reports,
  until,
}: {
  deps: ReportsDeps;
  ids: string[];
  reports: CompanyReport[];
  until: number;
}): Promise<{ checked: number; reports: number }> => {
  const done = { checked: 0, reports: 0 };
  for (const id of ids) {
    if (deps.now() >= until) break;
    const own = reports.filter((report) => report.companyId === id);
    try {
      await deps.store.saveReports({ ids: [id], reports: own });
      done.reports += own.length;
    } catch (error) {
      console.warn(
        `Annual reports of ${id} could not be saved, marked checked: ${describe(error)}`
      );
      await deps.store.markReportsChecked({ ids: [id] });
    }
    done.checked += 1;
  }
  return done;
};

/**
 * One batch: the due ids, one lookup, one save; when the save fails, the
 * companies one by one. Returns null when none is due.
 */
const checkBatch = async ({
  deps,
  limit,
  checkedBefore,
  until,
}: {
  deps: ReportsDeps;
  limit: number;
  checkedBefore: Date;
  until: number;
}) => {
  const ids = await deps.store.reportsDue({ limit, checkedBefore });
  if (ids.length === 0) return null;
  const reports = await deps.reports.lookup({ ids });
  try {
    await deps.store.saveReports({ ids, reports });
    return { checked: ids.length, reports: reports.length };
  } catch (error) {
    console.warn(`Annual reports of a batch could not be saved, one by one: ${describe(error)}`);
    return saveOneByOne({ deps, ids, reports, until });
  }
};

/**
 * The annual reports of due companies, in batches of `REPORTS_BATCH_SIZE`,
 * until `limit` companies are checked, none is due, or `deps.now()` reaches
 * `until`. A batch is written whole or not at all. A lookup that fails (or a
 * cut answer) is logged, leaves that batch as it was and ends the pass (the
 * next one asks again). A save that fails is retried company by company, and a
 * company that still fails is marked checked, so the pass goes on. Never throws.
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
      const batch = await checkBatch({ deps, limit: size, checkedBefore, until });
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
 * time budget is used. `left` is how many are still due after it, or null
 * when that count failed (the counts of what was done are answered anyway,
 * with the reason in `error`).
 */
export const fillReports = async ({ deps = liveDeps() }: { deps?: ReportsDeps } = {}): Promise<
  ReportsRun & { left: number | null }
> => {
  const run = await refreshReports({
    deps,
    limit: Number.POSITIVE_INFINITY,
    until: deps.now() + IMPORT_BUDGET_MS,
  });
  try {
    const left = await deps.store.countReportsDue({
      checkedBefore: staleBefore({ now: deps.now() }),
    });
    return { ...run, left };
  } catch (error) {
    console.warn(`The companies still due could not be counted: ${describe(error)}`);
    return { ...run, left: null, error: run.error ?? describe(error) };
  }
};
