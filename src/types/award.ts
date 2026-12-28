import type {
  AGE_LIMITS,
  AWARD_SORTS,
  BUYER_KINDS,
  CPV_GROUPS,
  PROCEDURE_KINDS,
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

/** 'competition' | 'direct' | 'unstated' (see `PROCEDURE_KINDS`) */
export type ProcedureKind = (typeof PROCEDURE_KINDS)[number];

/** '03' | '09' | … | '98' (see `CPV_GROUPS`) */
export type CpvGroup = (typeof CPV_GROUPS)[number];

/** What the list's URL says, after it has been checked: every field has a usable value. */
export interface AwardsQuery {
  /** The home page's one search field: found in the buyer's or the winner's name. */
  name?: string | undefined;
  /** '' when not set; matched anywhere in the name, without regard to case. */
  authority: string;
  winner: string;
  /** Every word of it is somewhere in what the contract is for (`title=` in the address). */
  title?: string | undefined;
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
  /** Only rows of this kind of procedure (`procedure=` in the address). */
  procedure?: ProcedureKind | undefined;
  /** Only what is bought in this main group (`cpv=45`): the first two digits of the row's code. */
  cpv?: CpvGroup | undefined;
  /** Only rows marked "one tender in a competition" (`single=1` in the address; see `awards.ts`). */
  single?: boolean | undefined;
  /** Only small procurements priced at 95% of their limit or more (`limit=1`; see `AT_LIMIT` in `awards.ts`). */
  limit?: boolean | undefined;
  /**
   * Only rows marked "one tender" whose buyer and winner met in at least three
   * such procedures (`repeat=1`; see `REPEATED` in `awards.ts`).
   */
  repeat?: boolean | undefined;
  /**
   * Only small procurements whose buyer bought from the same company, in one
   * calendar year and of one kind, in at least two procedures that together
   * reach the small-procurement limit (`split=1`; see `SPLIT` in `awards.ts`).
   */
  split?: boolean | undefined;
  /** Only this winner's contracts: a Latvian company's 11-digit number. Not a field of the form (kept as a hidden input). */
  winnerId?: string | undefined;
  /** Only this buyer's contracts: its registration number as stored. Not a field of the form either. */
  authorityId?: string | undefined;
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
  /** What the contract is for, in the buyer's words (`contractTitle`); null where a person won or bought, or on a row not read again since it was kept. */
  title: string | null;
  /** What the procurement bought: the notice's one main CPV code (`39298000-7`), the same for all its lots, as the feed has none per lot; null when it states none, or on a row not read again since it was kept. */
  cpv: string | null;
  /** From the notice type and the procedure type; `unstated` on a row not read again since the type was kept. */
  procedureKind: ProcedureKind;
  /** One tender in a competition, not a framework (see `awards.ts`). */
  oneTender: boolean;
  /** A small procurement priced at 95% of its limit or more (see `src/utils/small-limit.ts`). */
  atLimit: boolean;
  /**
   * Days from the contract's start (or else its conclusion) to its end; null
   * when the end, or both of the others, are not stated. Above 380 the
   * turnover is set against one year's part of the price (`yearPart`).
   */
  termDays: number | null;
}

export interface AwardsPage {
  rows: AwardRow[];
  total: number;
  /** The page shown: a page past the end gives the last one. */
  page: number;
  pageCount: number;
  pageSize: number;
}

/** One annual report in the panel of a company; euros. */
export interface PanelReport {
  periodStart: string; // yyyy-mm-dd
  periodEnd: string;
  turnover: number | null;
  profit: number | null;
  equity: number | null;
  employees: number | null;
}

/** What the register and the list say about one winner (see `awards-panels.ts`). */
export interface WinnerFacts {
  companyId: string;
  /** As the company's latest award states it; null when the list holds none. */
  name: string | null;
  /** yyyy-mm-dd; null when the company is not in the register's file or has no date. */
  registered: string | null;
  /** yyyy-mm-dd: the day the company was removed from the register, when it was. */
  terminated: string | null;
  /** Newest first, at most five. */
  reports: PanelReport[];
  /** How many rows the list holds for this winner. */
  contracts: number;
  /** From how many buyers (those with a number: a buyer who is a private person is not counted). */
  buyers: number;
}

/** A company that won from one buyer more than once. */
export interface TopWinner {
  /** Null for a company with no Latvian number (a foreign one). */
  companyId: string | null;
  /** As its latest award from this buyer states it. */
  name: string | null;
  /** How many rows the list holds for the two. */
  contracts: number;
}

/** What the list says about one buyer (see `awards-panels.ts`). */
export interface BuyerFacts {
  authorityId: string;
  /** As the buyer's latest award states it; null when the list holds none. */
  name: string | null;
  contracts: number;
  /** Distinct winners with a number or a name (a private person is never counted). */
  winners: number;
  /** Distinct lots (notice and lot) from a competition, not a framework, with a number of tenders stated. */
  withOffers: number;
  /** Of those, the lots with exactly one tender: the lots of the rows with the mark `oneTender`. */
  singleOffer: number;
  /** Who won from this buyer most often, at most `TOP_WINNERS_SHOWN`, each more than once. */
  topWinners: TopWinner[];
}
