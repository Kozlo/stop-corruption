import 'server-only';
import {
  HEAL_LIMIT,
  HEAL_MIN_LEFT_MS,
  HEAL_STALE_DAYS,
  IMPORT_BUDGET_MS,
  IMPORT_ROUTE_LIMIT_MS,
  REGISTER_BATCH_SIZE,
  REPORTS_MIN_LEFT_MS,
  REPORTS_RUN_LIMIT,
} from '@/constants/import';
import type {
  CompanyRecord,
  DayRecord,
  DayReport,
  ExtractedDay,
  ImportDeps,
  ImportReport,
  RegisterEntry,
} from '@/types/import';
import { extractDay } from '@/utils/extract-awards';
import { datastoreRegister } from '@/services/register-lookup';
import { datastoreReports } from '@/services/report-lookup';
import { refreshReports } from '@/services/company-reports';
import { databaseStore } from '@/services/import-store';
import { iubFeed } from '@/services/iub-feed';

const describe = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unknown error';

const chunks = <T>({ items, size }: { items: T[]; size: number }): T[][] =>
  Array.from({ length: Math.ceil(items.length / size) }, (_, index) =>
    items.slice(index * size, (index + 1) * size)
  );

const toCompany = ({ entry }: { entry: RegisterEntry }): CompanyRecord => ({
  companyId: entry.companyId,
  registered: entry.registered,
  closed: entry.closed,
  terminated: entry.terminated,
  source: 'datastore',
});

/** Asked and not found: stored as `none`, so the next import does not ask again. */
const toNone = ({ companyId }: { companyId: string }): CompanyRecord => ({
  companyId,
  registered: null,
  closed: null,
  terminated: null,
  source: 'none',
});

/** The companies for one batch of ids: the ones the register holds, the others as `none`. */
const lookupBatch = async ({ ids, deps }: { ids: string[]; deps: ImportDeps }) => {
  const found = new Map(
    (await deps.register.lookup({ ids })).map((entry) => [entry.companyId, entry])
  );
  const companies = ids.map((companyId) => {
    const entry = found.get(companyId);
    return entry === undefined ? toNone({ companyId }) : toCompany({ entry });
  });
  await deps.store.saveCompanies({ companies });
  return companies.length;
};

/** Looks the ids up in batches; returns how many were stored. Throws when the register does. */
const lookUpIds = async ({ ids, deps }: { ids: string[]; deps: ImportDeps }) => {
  let stored = 0;
  for (const batch of chunks({ items: ids, size: REGISTER_BATCH_SIZE })) {
    stored += await lookupBatch({ ids: batch, deps });
  }
  return stored;
};

/**
 * The fast path: registration dates for this day's winners the database has
 * not looked up yet. A failed lookup is logged, never fails the day, and is
 * made good by `healCompanies` at the end of a run. Returns how many ids were stored.
 */
const lookUpCompanies = async ({ ids, deps }: { ids: string[]; deps: ImportDeps }) => {
  try {
    const known = new Set(await deps.store.knownCompanies({ ids }));
    return await lookUpIds({ ids: ids.filter((id) => !known.has(id)), deps });
  } catch (error) {
    console.warn(`Register lookup failed, left for the end of the run: ${describe(error)}`);
    return 0;
  }
};

const DAY_MS = 86_400_000;

/**
 * The end of a run: winner ids in `awards` with no `companies` row (a lookup
 * that failed, or a day that was never read this time), then `none` rows
 * older than a week (a company that wins days after it registers may not be
 * in the datastore yet). At most `HEAL_LIMIT` ids; never fails the run.
 */
const healCompanies = async ({ deps }: { deps: ImportDeps }) => {
  try {
    const staleBefore = new Date(deps.now() - HEAL_STALE_DAYS * DAY_MS);
    const ids = await deps.store.companiesToLookUp({ limit: HEAL_LIMIT, staleBefore });
    return await lookUpIds({ ids, deps });
  } catch (error) {
    console.warn(`Register lookup at the end of the run failed: ${describe(error)}`);
    return 0;
  }
};

const recordOf = ({
  day,
  status,
  extracted,
  etag,
  error,
}: {
  day: string;
  status: DayRecord['status'];
  extracted: ExtractedDay | null;
  etag: string | null;
  error: string | null;
}): DayRecord => ({
  day,
  status,
  notices: extracted?.notices ?? 0,
  rows: extracted?.awards.length ?? 0,
  etag,
  error,
});

const skippedMessage = (extracted: ExtractedDay): string =>
  `${extracted.skipped} notice(s) skipped, unreadable; the first: ${extracted.skipReason ?? ''}`;

const importNotices = async ({
  day,
  notices,
  etag,
  deps,
}: {
  day: string;
  notices: unknown[];
  etag: string | null;
  deps: ImportDeps;
}): Promise<DayReport> => {
  const extracted = extractDay({ notices, day });
  const error = extracted.skipped === 0 ? null : skippedMessage(extracted);
  await deps.store.saveDay({
    record: recordOf({ day, status: 'imported', extracted, etag, error }),
    awards: extracted.awards,
    replacements: extracted.replacements,
  });
  const companies = await lookUpCompanies({ ids: extracted.companyIds, deps });
  return {
    day,
    status: 'imported',
    notices: extracted.notices,
    rows: extracted.awards.length,
    companies,
    ...(error === null ? {} : { error }),
  };
};

const reportOf = ({ day, status }: { day: string; status: DayReport['status'] }): DayReport => ({
  day,
  status,
  notices: 0,
  rows: 0,
  companies: 0,
});

const recordFailure = async ({
  day,
  error,
  deps,
}: {
  day: string;
  error: unknown;
  deps: ImportDeps;
}): Promise<DayReport> => {
  const message = describe(error);
  try {
    await deps.store.recordDay({
      record: recordOf({ day, status: 'failed', extracted: null, etag: null, error: message }),
    });
  } catch (storeError) {
    console.warn(`Could not record the failure of ${day}: ${describe(storeError)}`);
  }
  return { ...reportOf({ day, status: 'failed' }), error: message };
};

/** The ETag to send: the last import's, unless the day is to be read whatever it holds. */
const etagToSend = async ({
  day,
  deps,
  force,
}: {
  day: string;
  deps: ImportDeps;
  force: boolean;
}) => {
  if (force) return null;
  const stored = await deps.store.readDay({ day });
  return stored?.status === 'imported' ? stored.etag : null;
};

/**
 * One day: ask for the file with the ETag of the last import (304 leaves it
 * alone), read it, write it, look up new winners. `force` sends no ETag, so
 * the file is read and written again even when it has not changed (rows
 * imported before a column existed get its value). A day that fails is
 * recorded as failed and reported; it never stops the next one.
 */
export const importDay = async ({
  day,
  deps,
  force = false,
}: {
  day: string;
  deps: ImportDeps;
  force?: boolean;
}): Promise<DayReport> => {
  try {
    const etag = await etagToSend({ day, deps, force });
    const response = await deps.feed.fetchDay({ day, etag });
    if (response.kind === 'unchanged') return reportOf({ day, status: 'unchanged' });
    if (response.kind === 'missing') {
      await deps.store.recordDay({
        record: recordOf({ day, status: 'missing', extracted: null, etag: null, error: null }),
      });
      return reportOf({ day, status: 'missing' });
    }
    return await importNotices({ day, notices: response.notices, etag: response.etag, deps });
  } catch (error) {
    return recordFailure({ day, error, deps });
  }
};

const liveDeps = (): ImportDeps => ({
  store: databaseStore(),
  feed: iubFeed,
  register: datastoreRegister,
  reports: datastoreReports,
  now: Date.now,
});

/**
 * The days in the order given (oldest first), one at a time, then the
 * register lookups that are owed, then the annual reports of up to
 * `REPORTS_RUN_LIMIT` due companies while `REPORTS_MIN_LEFT_MS` of the route's
 * time is left. A day that would start after the time budget is reported
 * `skipped`, for the next run; the lookups are left out when too little of the
 * route's time remains (the next run does them). Neither lookup fails the run.
 * `force` reads every day again whether or not its file changed (`importDay`).
 */
export const runImport = async ({
  days,
  deps = liveDeps(),
  force = false,
}: {
  days: string[];
  deps?: ImportDeps;
  force?: boolean;
}): Promise<ImportReport> => {
  const started = deps.now();
  const reports: DayReport[] = [];
  for (const day of days) {
    const late = deps.now() - started > IMPORT_BUDGET_MS;
    reports.push(
      late ? reportOf({ day, status: 'skipped' }) : await importDay({ day, deps, force })
    );
  }
  const left = IMPORT_ROUTE_LIMIT_MS - (deps.now() - started);
  const healed = left < HEAL_MIN_LEFT_MS ? 0 : await healCompanies({ deps });
  const { checked, error } = await refreshReports({
    deps,
    limit: REPORTS_RUN_LIMIT,
    until: started + IMPORT_ROUTE_LIMIT_MS - REPORTS_MIN_LEFT_MS,
  });
  return { days: reports, healed, reportsChecked: checked, reportsError: error };
};
