import type { BuyerKind, WinnerKind } from '@/types/award';

/** One row of `awards`, as the import writes it. */
export interface AwardRecord {
  id: string;
  noticeId: string;
  procedureId: string | null;
  noticeType: string;
  day: string;
  decided: string | null;
  authorityName: string;
  authoritySearch: string;
  authorityId: string | null;
  buyerKind: BuyerKind;
  winnerName: string | null;
  winnerSearch: string | null;
  winnerCompanyId: string | null;
  winnerKind: WinnerKind;
  price: number | null;
  framework: boolean;
  offers: number | null;
  euFunded: boolean | null;
  cancelled: boolean;
  current: boolean;
  eisUrl: string | null;
  lowestOffer: number | null;
  highestOffer: number | null;
}

/** `oldNoticeId` is in `newNoticeId`'s `clonedFrom` chain. */
export interface Replacement {
  oldNoticeId: string;
  newNoticeId: string;
}

/** What one day file holds. Every row is `current`: the service decides otherwise. */
export interface ExtractedDay {
  /** Award notices in the file (also those with no winner row). */
  notices: number;
  awards: AwardRecord[];
  replacements: Replacement[];
  /** Latvian 11-digit company ids that won, once each. Never a person's. */
  companyIds: string[];
}

export type StoredDayStatus = 'imported' | 'missing' | 'failed';

export interface StoredDay {
  status: StoredDayStatus;
  etag: string | null;
}

/** What goes into `import_days` for a day. */
export interface DayRecord {
  day: string;
  status: StoredDayStatus;
  notices: number;
  rows: number;
  /** Taken by an imported day; a missing or failed one keeps the last good ETag. */
  etag: string | null;
  error: string | null;
}

export interface CompanyRecord {
  companyId: string;
  registered: string | null;
  closed: string | null;
  terminated: string | null;
  source: 'datastore' | 'none';
}

export type FeedResponse =
  | { kind: 'unchanged' }
  | { kind: 'missing' }
  | { kind: 'notices'; notices: unknown[]; etag: string | null };

export interface DayFeed {
  fetchDay: (args: { day: string; etag: string | null }) => Promise<FeedResponse>;
}

/** What the register holds for a company: dates as `yyyy-mm-dd`. */
export interface RegisterEntry {
  companyId: string;
  registered: string | null;
  terminated: string | null;
  closed: string | null;
}

export interface Register {
  lookup: (args: { ids: string[] }) => Promise<RegisterEntry[]>;
}

/** The database, as the import needs it. */
export interface ImportStore {
  readDay: (args: { day: string }) => Promise<StoredDay | null>;
  /** The ids, out of `ids`, that a later notice already replaces. */
  replacedAmong: (args: { ids: string[] }) => Promise<string[]>;
  /** One transaction: the replacements, the rows, the old notices' rows set to not current, the day. */
  saveDay: (args: {
    record: DayRecord;
    awards: AwardRecord[];
    replacements: Replacement[];
  }) => Promise<void>;
  recordDay: (args: { record: DayRecord }) => Promise<void>;
  knownCompanies: (args: { ids: string[] }) => Promise<string[]>;
  saveCompanies: (args: { companies: CompanyRecord[] }) => Promise<void>;
}

export interface ImportDeps {
  store: ImportStore;
  feed: DayFeed;
  register: Register;
  now: () => number;
}

export type DayOutcome = 'imported' | 'unchanged' | 'missing' | 'failed' | 'skipped';

export interface DayReport {
  day: string;
  status: DayOutcome;
  notices: number;
  rows: number;
  /** Winner ids newly looked up in the register. */
  companies: number;
  error?: string | undefined;
}
