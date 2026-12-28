// The database's tables. Kept outside `src/lib/db/`: every file there carries
// `server-only`, which throws when `drizzle-kit` loads this file to generate a
// migration. Changing a table: edit it here, then `yarn db:generate`; the owner
// applies the migration.
import { sql } from 'drizzle-orm';
import {
  bigint,
  boolean,
  check,
  date,
  index,
  integer,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';
import { BUYER_KINDS, WINNER_KINDS } from '@/constants/awards';

/** The rows the list shows: an award that is neither replaced nor cancelled. */
const LISTED = sql`current and not cancelled`;

/** One row per day file the import has asked for. */
export const importDays = pgTable('import_days', {
  day: date('day', { mode: 'string' }).primaryKey(),
  status: text('status', { enum: ['imported', 'missing', 'failed'] }).notNull(),
  notices: integer('notices').notNull().default(0),
  rows: integer('rows').notNull().default(0),
  etag: text('etag'),
  importedAt: timestamp('imported_at', { withTimezone: true }).notNull().defaultNow(),
  error: text('error'),
});

/** Every id in a notice's `clonedFrom` chain, pointing at the notice that replaces it. */
export const replacements = pgTable(
  'replacements',
  {
    oldNoticeId: uuid('old_notice_id').notNull(),
    newNoticeId: uuid('new_notice_id').notNull(),
  },
  (table) => [primaryKey({ columns: [table.oldNoticeId, table.newNoticeId] })]
);

/** One row per winning party: notice x lot x contract x winner x party. */
export const awards = pgTable(
  'awards',
  {
    /** `<notice>:<lot>:<contract>:<winner>:<party index>` */
    id: text('id').primaryKey(),
    noticeId: uuid('notice_id').notNull(),
    procedureId: uuid('procedure_id'),
    noticeType: text('notice_type').notNull(),
    /** The day file the row came from. */
    day: date('day', { mode: 'string' }).notNull(),
    decided: date('decided', { mode: 'string' }),
    /** As published, for display. Null for a buyer who is a private person (N4). */
    authorityName: text('authority_name'),
    /** `toSearchText` of the name: what a search matches. Null for a private person. */
    authoritySearch: text('authority_search'),
    authorityId: text('authority_id'),
    buyerKind: text('buyer_kind', { enum: BUYER_KINDS }).notNull(),
    /** As published, for display. Null for a person (N4). */
    winnerName: text('winner_name'),
    /** `toSearchText` of the name: what a search matches. Null for a person. */
    winnerSearch: text('winner_search'),
    winnerCompanyId: text('winner_company_id'),
    winnerKind: text('winner_kind', { enum: WINNER_KINDS }).notNull(),
    /** Euros without VAT. */
    price: numeric('price', { precision: 14, scale: 2, mode: 'number' }),
    framework: boolean('framework').notNull(),
    offers: integer('offers'),
    euFunded: boolean('eu_funded'),
    cancelled: boolean('cancelled').notNull(),
    /** False once a later notice replaces this one. */
    current: boolean('current').notNull(),
    eisUrl: text('eis_url'),
    lowestOffer: numeric('lowest_offer', { precision: 14, scale: 2, mode: 'number' }),
    highestOffer: numeric('highest_offer', { precision: 14, scale: 2, mode: 'number' }),
    /** How many parties the winner has: above 1 it is a group, and `price` is the group's, not this party's. */
    parties: integer('parties').notNull().default(1),
    // The procedure's side facts, as the notice states them. Null when it does
    // not, and on a row imported before they were read, until its day is read again.
    /** `open`, `restricted`, `neg-w-call`, `neg-wo-call`, `comp-dial`, … */
    procedureType: text('procedure_type'),
    /** `pil-over`, `pil-under`, `law-9`, `mk_104`, … */
    legalBasis: text('legal_basis'),
    /** Why there was no call for competition, as coded (`directAwardJustificationCode`). */
    directReason: text('direct_reason'),
    /** `supplies`, `services`, `works`. */
    nature: text('nature'),
    /** The main CPV code, as stated (`39298000-7`). */
    cpv: text('cpv'),
    /** Whether price was the lot's only award criterion. */
    priceOnly: boolean('price_only'),
    /** The lot's framework kind: `none`, `fa-wo-rc`, `fa-w-rc`, `fa-mix`. */
    lotFramework: text('lot_framework'),
    /** The contract's days: concluded, runs from, runs to. */
    concluded: date('concluded', { mode: 'string' }),
    contractStart: date('contract_start', { mode: 'string' }),
    contractEnd: date('contract_end', { mode: 'string' }),
    /**
     * What the contract is for, in the buyer's words: the contract's title, or its lot's or the
     * procurement's name where the title says nothing (`contractTitle`). Null where a person won
     * or bought (N4), and on a row imported before it was read, until its day is read again.
     */
    title: text('title'),
    /** `toSearchText` of the title: what a search matches. */
    titleSearch: text('title_search'),
  },
  (table) => [
    // A private person is never stored by name or code, whatever the import does.
    check(
      'awards_person_has_no_name',
      sql`${table.winnerKind} <> 'person' or (${table.winnerName} is null and ${table.winnerSearch} is null and ${table.winnerCompanyId} is null)`
    ),
    // A buyer who is a private person is stored with no name and no code either:
    // the three columns are all set or all null.
    check(
      'awards_authority_has_no_person',
      sql`(${table.authorityName} is null) = (${table.authoritySearch} is null) and (${table.authorityName} is not null or ${table.authorityId} is null)`
    ),
    // A title can name the person who won or bought, so such a row has none.
    check(
      'awards_title_has_no_person',
      sql`(${table.title} is null) = (${table.titleSearch} is null) and (${table.title} is null or (${table.winnerKind} <> 'person' and ${table.authorityName} is not null))`
    ),
    // Search matches the normalized columns, without case or diacritics.
    index('awards_winner_search_trgm_idx')
      .using('gin', table.winnerSearch.op('gin_trgm_ops'))
      .where(LISTED),
    index('awards_authority_search_trgm_idx')
      .using('gin', table.authoritySearch.op('gin_trgm_ops'))
      .where(LISTED),
    index('awards_title_search_trgm_idx')
      .using('gin', table.titleSearch.op('gin_trgm_ops'))
      .where(LISTED),
    // In the order the list asks for when it sorts newest or largest first.
    index('awards_decided_idx').on(table.decided.desc().nullsLast(), table.id.desc()).where(LISTED),
    index('awards_price_idx').on(table.price.desc().nullsLast(), table.id.desc()).where(LISTED),
    index('awards_offers_idx').on(table.offers.desc().nullsLast(), table.id.desc()).where(LISTED),
    // One company's and one buyer's contracts (the list's `winnerId` and
    // `authorityId` filters and their panels), newest first.
    index('awards_winner_company_idx')
      .on(table.winnerCompanyId, table.decided.desc().nullsLast(), table.id.desc())
      .where(LISTED),
    index('awards_authority_id_idx')
      .on(table.authorityId, table.decided.desc().nullsLast(), table.id.desc())
      .where(LISTED),
    // The import marks a notice's rows replaced by notice id.
    index('awards_notice_id_idx').on(table.noticeId),
  ]
);

/** One row per Latvian 11-digit winner id ever looked up in the register. */
export const companies = pgTable('companies', {
  companyId: text('company_id').primaryKey(),
  registered: date('registered', { mode: 'string' }),
  closed: text('closed'),
  terminated: date('terminated', { mode: 'string' }),
  /** `none`: asked, and not found. */
  source: text('source', { enum: ['datastore', 'csv', 'none'] }).notNull(),
  lookedUpAt: timestamp('looked_up_at', { withTimezone: true }).notNull().defaultNow(),
  /** When the annual reports were last asked for. Null: never asked. */
  reportsCheckedAt: timestamp('reports_checked_at', { withTimezone: true }),
});

/** One row per annual report of a winner company: the company's own report (UGP), never a group's. */
export const companyReports = pgTable(
  'company_reports',
  {
    companyId: text('company_id').notNull(),
    /** The last day of the financial year the report covers. */
    periodEnd: date('period_end', { mode: 'string' }).notNull(),
    periodStart: date('period_start', { mode: 'string' }).notNull(),
    /** Euros (the register's figure times its scale). Null when the statement has none. */
    turnover: numeric('turnover', { precision: 16, scale: 2, mode: 'number' }),
    profit: numeric('profit', { precision: 16, scale: 2, mode: 'number' }),
    equity: numeric('equity', { precision: 16, scale: 2, mode: 'number' }),
    employees: integer('employees'),
    /** The register's id of the statement, and the day it was entered there. */
    statementId: bigint('statement_id', { mode: 'number' }).notNull(),
    filed: date('filed', { mode: 'string' }),
  },
  (table) => [primaryKey({ columns: [table.companyId, table.periodEnd] })]
);
