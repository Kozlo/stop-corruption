import { readDayFile } from '@/test-support/iub-fixtures';
import type {
  AwardRecord,
  CompanyRecord,
  CompanyReport,
  DayFeed,
  DayRecord,
  FeedResponse,
  ImportDeps,
  ImportStore,
  Register,
  RegisterEntry,
  Replacement,
  ReportSource,
  ReportsStore,
} from '@/types/import';

type StoredRow = AwardRecord & { current: boolean };

/**
 * The reports' part of the database, kept in memory: `checked` holds each
 * company's check time (set to `now()` by a save), `reports` its reports.
 */
const memoryReports = ({
  companies,
  now,
  failSave,
}: {
  companies: Map<string, CompanyRecord>;
  now: () => number;
  failSave: (args: { ids: string[] }) => boolean;
}) => {
  const checked = new Map<string, number>();
  const reports = new Map<string, CompanyReport[]>();
  const due = (checkedBefore: Date) =>
    [...companies.values()]
      .filter((company) => company.source === 'datastore')
      .map((company) => ({ id: company.companyId, at: checked.get(company.companyId) ?? null }))
      .filter(({ at }) => at === null || at < checkedBefore.getTime())
      .sort((a, b) => (a.at ?? -Infinity) - (b.at ?? -Infinity) || a.id.localeCompare(b.id))
      .map(({ id }) => id);
  const saves: string[][] = [];
  const marked: string[][] = [];
  const store: ReportsStore = {
    reportsDue: ({ limit, checkedBefore }) => Promise.resolve(due(checkedBefore).slice(0, limit)),
    countReportsDue: ({ checkedBefore }) => Promise.resolve(due(checkedBefore).length),
    saveReports: ({ ids, reports: found }) => {
      if (failSave({ ids })) return Promise.reject(new Error('the save failed'));
      saves.push(ids);
      for (const id of ids) {
        const own = found.filter((report) => report.companyId === id);
        // As the SQL does: a company the answer has no statement for keeps its reports.
        if (own.length > 0) reports.set(id, own);
        checked.set(id, now());
      }
      return Promise.resolve();
    },
    markReportsChecked: ({ ids }) => {
      marked.push(ids);
      for (const id of ids) checked.set(id, now());
      return Promise.resolve();
    },
  };
  return { store, checked, reports, saves, marked };
};

/**
 * The database as the import sees it, kept in memory, with the rules the SQL
 * has: a new row is current unless a replacement names its notice, a row that
 * exists keeps its `current` when it is written again, the rows of replaced
 * notices become not current. The SQL itself is checked as text in
 * `import-store.test.ts`, and against a real Postgres (`test-database.ts`)
 * in `import-store-database.test.ts` and `reports-store.test.ts`.
 */
export const memoryStore = ({
  now = () => 0,
  failSave = () => false,
}: {
  now?: () => number;
  /** Makes `saveReports` throw for the ids it is given, to test what the pass does then. */
  failSave?: (args: { ids: string[] }) => boolean;
} = {}) => {
  const rows = new Map<string, StoredRow>();
  const stale = new Set<string>();
  const links: Replacement[] = [];
  const days = new Map<string, DayRecord>();
  const companies = new Map<string, CompanyRecord>();
  const writes = { saveDay: 0, saveCompanies: 0 };
  const reported = memoryReports({ companies, now, failSave });
  const store: ImportStore = {
    ...reported.store,
    readDay: ({ day }) => {
      const record = days.get(day);
      return Promise.resolve(record ? { status: record.status, etag: record.etag } : null);
    },
    saveDay: ({ record, awards, replacements }) => {
      writes.saveDay += 1;
      for (const link of replacements) {
        if (
          !links.some(
            (l) => l.oldNoticeId === link.oldNoticeId && l.newNoticeId === link.newNoticeId
          )
        )
          links.push(link);
      }
      for (const row of awards) {
        const replaced = links.some((l) => l.oldNoticeId === row.noticeId);
        rows.set(row.id, { ...row, current: rows.get(row.id)?.current ?? !replaced });
      }
      const old = new Set(replacements.map((l) => l.oldNoticeId));
      for (const [id, row] of rows)
        if (old.has(row.noticeId)) rows.set(id, { ...row, current: false });
      days.set(record.day, record);
      return Promise.resolve();
    },
    recordDay: ({ record }) => {
      const before = days.get(record.day);
      days.set(record.day, {
        ...record,
        etag: record.status === 'imported' ? record.etag : (before?.etag ?? null),
      });
      return Promise.resolve();
    },
    knownCompanies: ({ ids }) => Promise.resolve(ids.filter((id) => companies.has(id))),
    companiesToLookUp: ({ limit }) => {
      const wanted = new Set<string>();
      for (const row of rows.values()) {
        const id = row.winnerCompanyId;
        if (
          row.winnerKind === 'company' &&
          id !== null &&
          /^\d{11}$/.test(id) &&
          !companies.has(id)
        )
          wanted.add(id);
      }
      for (const [id, company] of companies)
        if (company.source === 'none' && stale.has(id)) wanted.add(id);
      return Promise.resolve([...wanted].slice(0, limit));
    },
    saveCompanies: ({ companies: more }) => {
      writes.saveCompanies += 1;
      for (const company of more) {
        companies.set(company.companyId, company);
        stale.delete(company.companyId);
      }
      return Promise.resolve();
    },
  };
  const currentOf = (noticeId: string) =>
    [...rows.values()].filter((row) => row.noticeId === noticeId).map((row) => row.current);
  return { store, rows, links, days, companies, writes, currentOf, stale, reported };
};

export const feedOf = (
  files: Record<string, FeedResponse>
): DayFeed & { asked: string[]; etags: (string | null)[] } => {
  const asked: string[] = [];
  const etags: (string | null)[] = [];
  return {
    asked,
    etags,
    fetchDay: ({ day, etag }) => {
      asked.push(day);
      etags.push(etag);
      const file = files[day];
      if (file === undefined) return Promise.reject(new Error('feed offline'));
      return Promise.resolve(file);
    },
  };
};

export const registerOf = (entries: RegisterEntry[]): Register & { asked: string[][] } => {
  const asked: string[][] = [];
  return {
    asked,
    lookup: ({ ids }) => {
      asked.push(ids);
      return Promise.resolve(entries.filter((entry) => ids.includes(entry.companyId)));
    },
  };
};

/** The register's annual reports, from a list; records each batch of ids it was asked for. */
export const reportsOf = (reports: CompanyReport[]): ReportSource & { asked: string[][] } => {
  const asked: string[][] = [];
  return {
    asked,
    lookup: ({ ids }) => {
      asked.push(ids);
      return Promise.resolve(reports.filter((report) => ids.includes(report.companyId)));
    },
  };
};

/** A report of a made-up company, any field replaced by `overrides`. */
export const reportOf = (overrides: Partial<CompanyReport> = {}): CompanyReport => ({
  companyId: '40000000001',
  periodEnd: '2024-12-31',
  periodStart: '2024-01-01',
  turnover: 125000,
  profit: 8000,
  equity: 40000,
  employees: 7,
  statementId: 1001,
  filed: '2025-05-20',
  ...overrides,
});

export const notices = ({
  name,
  etag = '"e1"',
}: {
  name: string;
  etag?: string;
}): FeedResponse => ({
  kind: 'notices',
  notices: readDayFile({ name }),
  etag,
});

export const depsOf = ({
  store,
  feed,
  register = registerOf([]),
  reports = reportsOf([]),
  now = () => 0,
}: {
  store: ImportStore;
  feed: DayFeed;
  register?: Register;
  reports?: ReportSource;
  now?: () => number;
}): ImportDeps => ({ store, feed, register, reports, now });
