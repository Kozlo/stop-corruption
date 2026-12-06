import type {
  AGE_LIMITS,
  AWARD_SORTS,
  BUYER_KINDS,
  SHARE_LIMITS,
  SORT_DIRECTIONS,
  WINNER_KINDS,
} from '@/constants/awards';

/** 'decided' | 'price' | 'offers' | 'winner' | 'authority' | 'registered' | 'turnover' | 'share' */
export type AwardSort = (typeof AWARD_SORTS)[number];

/** 'asc' | 'desc' */
export type SortDirection = (typeof SORT_DIRECTIONS)[number];

/** 'public' | 'project' | 'service' */
export type BuyerKind = (typeof BUYER_KINDS)[number];

/** '6m' | '1y' | '2y' */
export type AgeLimit = (typeof AGE_LIMITS)[number];

/** 'half' | 'whole' | 'double' */
export type ShareLimit = (typeof SHARE_LIMITS)[number];

/** 'company' | 'foreign' | 'person' */
export type WinnerKind = (typeof WINNER_KINDS)[number];

/** What the list's URL says, after it has been checked: every field has a usable value. */
export interface AwardsQuery {
  /** '' when not set; matched anywhere in the name, without regard to case. */
  authority: string;
  winner: string;
  /** In euros. A price filter leaves out the rows with no price. */
  priceMin?: number | undefined;
  priceMax?: number | undefined;
  /** An offers filter leaves out the rows with no count. */
  offersMin?: number | undefined;
  offersMax?: number | undefined;
  /** yyyy-mm-dd, on the decision date; both ends included. */
  from?: string | undefined;
  to?: string | undefined;
  buyerKind?: BuyerKind | undefined;
  /** The winner was registered less than this before the decision day. */
  age?: AgeLimit | undefined;
  /** Only rows whose price can be set against the winner's turnover (see `awards.ts`) and is at least this much of it. */
  share?: ShareLimit | undefined;
  sort: AwardSort;
  direction: SortDirection;
  /** From 1. */
  page: number;
}

export interface AwardRow {
  id: string;
  /** Null for a private person, who is never stored by name. */
  winnerName: string | null;
  winnerCompanyId: string | null;
  winnerKind: WinnerKind;
  /** yyyy-mm-dd: the winner's registration in the Latvian register, when known. */
  registered: string | null;
  /** Days from registration to the decision, when both are known. */
  ageDays: number | null;
  authorityName: string | null; // null for a buyer who is a private person (N4)
  authorityId: string | null;
  buyerKind: BuyerKind;
  /** In euros, without VAT. */
  price: number | null;
  framework: boolean;
  offers: number | null;
  /** yyyy-mm-dd */
  decided: string | null;
  eisUrl: string | null;
  /** How many parties the winner has; above 1 the price is the whole group's. */
  parties: number;
  /** The winner's last annual report that ended before the decision day; all null when there is none. */
  reportPeriodStart: string | null; // yyyy-mm-dd
  reportPeriodEnd: string | null;
  /** Euros, in that report. */
  turnover: number | null;
  employees: number | null;
  /** The price can be set against the turnover (see `awards.ts`). */
  comparable: boolean;
}

export interface AwardsPage {
  rows: AwardRow[];
  total: number;
  /** The page shown: a page past the end gives the last one. */
  page: number;
  pageCount: number;
  pageSize: number;
}
