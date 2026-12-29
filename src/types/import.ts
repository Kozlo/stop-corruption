import type { BuyerKind, WinnerKind } from '@/types/award';

/** One row of `awards`, as the import writes it. */
export interface AwardRecord {
  id: string;
  noticeId: string;
  procedureId: string | null;
  noticeType: string;
  day: string;
  decided: string | null;
  /** Null for a buyer who is a private person (N4). */
  authorityName: string | null;
  authoritySearch: string | null;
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
  eisUrl: string | null;
  lowestOffer: number | null;
  highestOffer: number | null;
  /** How many parties the winner has; above 1 the price is the group's. */
  parties: number;
  /**
   * The procedure's side facts, as the notice states them, or null: the
   * procedure type (`open`, `neg-wo-call`, …), the legal basis (`pil-over`, …),
   * the reason for a direct award, the kind of contract (`supplies`,
   * `services`, `works`) and the main CPV code.
   */
  procedureType: string | null;
  legalBasis: string | null;
  directReason: string | null;
  nature: string | null;
  cpv: string | null;
  /** Whether price was the lot's only award criterion; null when the lot does not say. */
  priceOnly: boolean | null;
  /** The lot's framework kind: `none`, `fa-wo-rc`, `fa-w-rc`, `fa-mix`, or null when not stated. */
  lotFramework: string | null;
  /** The contract's days, `yyyy-mm-dd`: concluded, runs from, runs to. */
  concluded: string | null;
  contractStart: string | null;
  contractEnd: string | null;
  /** What the contract is for (`contractTitle`), and `toSearchText` of it. Both null where a person won or bought (N4). */
  title: string | null;
  titleSearch: string | null;
}

/** `oldNoticeId` is in `newNoticeId`'s `clonedFrom` chain. */
export interface Replacement {
  oldNoticeId: string;
  newNoticeId: string;
}

/** What one day file holds. `current` is not here: the database sets it. */
export interface ExtractedDay {
  /** Award notices in the file (also those with no winner row). */
  notices: number;
  awards: AwardRecord[];
  replacements: Replacement[];
  /** Latvian 11-digit company ids that won, once each. Never a person's. */
  companyIds: string[];
  /** Award notices that could not be read and were left out. */
  skipped: number;
  /** What the first of them got wrong. */
  skipReason: string | null;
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

/** One annual report, as `company_reports` holds it: euros, days as `yyyy-mm-dd`. */
export interface CompanyReport {
  companyId: string;
  periodEnd: string;
  periodStart: string;
  turnover: number | null;
  profit: number | null;
  equity: number | null;
  employees: number | null;
  statementId: number;
  filed: string | null;
}

/** The register's annual reports; a company with none is missing from the answer. */
export interface ReportSource {
  lookup: (args: { ids: string[] }) => Promise<CompanyReport[]>;
}

/** The database, as keeping the reports current needs it. */
export interface ReportsStore {
  /**
   * Companies in the register (`source = 'datastore'`) whose reports were never
   * asked for or were asked for before `checkedBefore`: never asked first, then
   * the longest unasked. At most `limit`.
   */
  reportsDue: (args: { limit: number; checkedBefore: Date }) => Promise<string[]>;
  countReportsDue: (args: { checkedBefore: Date }) => Promise<number>;
  /**
   * One transaction: the reports of each company that `reports` has statements
   * for are replaced by them (a company with none keeps what it has), and every
   * company's check time is set to now.
   */
  saveReports: (args: { ids: string[]; reports: CompanyReport[] }) => Promise<void>;
  /** Sets these companies' check time to now and touches nothing else. */
  markReportsChecked: (args: { ids: string[] }) => Promise<void>;
}

/** The database, as the import needs it. */
export interface ImportStore extends ReportsStore {
  readDay: (args: { day: string }) => Promise<StoredDay | null>;
  /** One transaction: the replacements, the rows (current unless a replacement names their notice), the old notices' rows set to not current, the day. */
  saveDay: (args: {
    record: DayRecord;
    awards: AwardRecord[];
    replacements: Replacement[];
  }) => Promise<void>;
  recordDay: (args: { record: DayRecord }) => Promise<void>;
  knownCompanies: (args: { ids: string[] }) => Promise<string[]>;
  /**
   * Winner ids with no `companies` row, then `none` rows looked up before
   * `staleBefore`, at most `limit` in all.
   */
  companiesToLookUp: (args: { limit: number; staleBefore: Date }) => Promise<string[]>;
  saveCompanies: (args: { companies: CompanyRecord[] }) => Promise<void>;
}

export interface ImportDeps {
  store: ImportStore;
  feed: DayFeed;
  register: Register;
  reports: ReportSource;
  now: () => number;
}

export interface ReportsDeps {
  store: ReportsStore;
  reports: ReportSource;
  now: () => number;
}

/** What one pass over the due companies did. */
export interface ReportsRun {
  /** Companies whose reports were asked for and saved. */
  checked: number;
  /** Reports saved for them. */
  reports: number;
  /** Why the pass stopped early, when it did: nothing more was written. */
  error: string | null;
}

export type DayOutcome = 'imported' | 'unchanged' | 'missing' | 'failed' | 'skipped';

export interface ImportReport {
  days: DayReport[];
  /** Companies looked up at the end of the run, for winners of any day. */
  healed: number;
  /** Companies whose annual reports were asked for at the end of the run. */
  reportsChecked: number;
  /** Why that pass ended with an error (a short text), or null. */
  reportsError: string | null;
}

export interface DayReport {
  day: string;
  status: DayOutcome;
  notices: number;
  rows: number;
  /** Winner ids newly looked up in the register. */
  companies: number;
  error?: string | undefined;
}
