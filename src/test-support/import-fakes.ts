import type {
  AwardRecord,
  CompanyRecord,
  DayFeed,
  DayRecord,
  FeedResponse,
  ImportStore,
  Register,
  RegisterEntry,
  Replacement,
} from '@/types/import';

/**
 * The database as the import sees it, kept in memory, with the rules the SQL
 * has: a row that exists keeps its `current` when it is written again, the
 * rows of replaced notices become not current.
 */
export const memoryStore = () => {
  const rows = new Map<string, AwardRecord>();
  const links: Replacement[] = [];
  const days = new Map<string, DayRecord>();
  const companies = new Map<string, CompanyRecord>();
  const writes = { saveDay: 0, saveCompanies: 0 };
  const store: ImportStore = {
    readDay: ({ day }) => {
      const record = days.get(day);
      return Promise.resolve(record ? { status: record.status, etag: record.etag } : null);
    },
    replacedAmong: ({ ids }) =>
      Promise.resolve(links.map((l) => l.oldNoticeId).filter((id) => ids.includes(id))),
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
      for (const row of awards)
        rows.set(row.id, { ...row, current: rows.get(row.id)?.current ?? row.current });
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
    saveCompanies: ({ companies: more }) => {
      writes.saveCompanies += 1;
      for (const company of more) companies.set(company.companyId, company);
      return Promise.resolve();
    },
  };
  const currentOf = (noticeId: string) =>
    [...rows.values()].filter((row) => row.noticeId === noticeId).map((row) => row.current);
  return { store, rows, links, days, companies, writes, currentOf };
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
