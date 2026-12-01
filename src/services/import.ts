import 'server-only';
import { IMPORT_BUDGET_MS, REGISTER_BATCH_SIZE } from '@/constants/import';
import type {
  AwardRecord,
  CompanyRecord,
  DayRecord,
  DayReport,
  ExtractedDay,
  ImportDeps,
  RegisterEntry,
} from '@/types/import';
import { extractDay } from '@/utils/extract-awards';
import { datastoreRegister } from '@/services/register-lookup';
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

/**
 * Registration dates for the winners the database has not looked up yet. A
 * failed lookup is logged and left for the next import: it never fails the
 * day. Returns how many ids were stored.
 */
const lookUpCompanies = async ({ ids, deps }: { ids: string[]; deps: ImportDeps }) => {
  let stored = 0;
  try {
    const known = new Set(await deps.store.knownCompanies({ ids }));
    const unknown = ids.filter((id) => !known.has(id));
    for (const batch of chunks({ items: unknown, size: REGISTER_BATCH_SIZE })) {
      stored += await lookupBatch({ ids: batch, deps });
    }
  } catch (error) {
    console.warn(`Register lookup failed, left for the next import: ${describe(error)}`);
  }
  return stored;
};

/** A row is not current when a notice already replaces its notice, or one in this day does. */
const withCurrent = ({
  extracted,
  replaced,
}: {
  extracted: ExtractedDay;
  replaced: string[];
}): AwardRecord[] => {
  const superseded = new Set([...replaced, ...extracted.replacements.map((r) => r.oldNoticeId)]);
  return extracted.awards.map((row) => ({ ...row, current: !superseded.has(row.noticeId) }));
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
  const noticeIds = [...new Set(extracted.awards.map((row) => row.noticeId))];
  const replaced = await deps.store.replacedAmong({ ids: noticeIds });
  await deps.store.saveDay({
    record: recordOf({ day, status: 'imported', extracted, etag, error: null }),
    awards: withCurrent({ extracted, replaced }),
    replacements: extracted.replacements,
  });
  const companies = await lookUpCompanies({ ids: extracted.companyIds, deps });
  return {
    day,
    status: 'imported',
    notices: extracted.notices,
    rows: extracted.awards.length,
    companies,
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

/**
 * One day: ask for the file with the ETag of the last import (304 leaves it
 * alone), read it, write it, look up new winners. A day that fails is
 * recorded as failed and reported; it never stops the next one.
 */
export const importDay = async ({
  day,
  deps,
}: {
  day: string;
  deps: ImportDeps;
}): Promise<DayReport> => {
  try {
    const stored = await deps.store.readDay({ day });
    const etag = stored?.status === 'imported' ? stored.etag : null;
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
  now: Date.now,
});

/**
 * The days in the order given (oldest first), one at a time. A day that
 * would start after the time budget is reported `skipped`, for the next run.
 */
export const runImport = async ({
  days,
  deps = liveDeps(),
}: {
  days: string[];
  deps?: ImportDeps;
}): Promise<DayReport[]> => {
  const started = deps.now();
  const reports: DayReport[] = [];
  for (const day of days) {
    const late = deps.now() - started > IMPORT_BUDGET_MS;
    reports.push(late ? reportOf({ day, status: 'skipped' }) : await importDay({ day, deps }));
  }
  return reports;
};
