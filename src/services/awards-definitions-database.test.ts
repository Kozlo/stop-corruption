import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { awards } from '@/lib/schema';
import { AT_LIMIT, ONE_TENDER, PROCEDURE_KIND, TERM_DAYS, YEAR_PRICE } from '@/services/awards';
import { award, database, testState } from '@/test-support/awards-database-kit';
import { openTestDatabase } from '@/test-support/test-database';
import { contractTermDays, yearPart } from '@/utils/contract-term';
import { isOneTender, procedureKind } from '@/utils/procedure-kind';
import { isAtSmallLimit } from '@/utils/small-limit';

// The SQL definitions in `awards.ts` and the TypeScript ones in `src/utils`
// (which the row's badge and the browser checks use) give the same answer on
// the same rows: the kind, the mark, the term and one year's part of the price.

const client = new PGlite({ extensions: { pg_trgm } });

beforeAll(async () => {
  Object.assign(testState, await openTestDatabase({ client }));
}, 30_000);

beforeEach(async () => {
  await testState.reset?.();
});

afterAll(async () => {
  await client.close();
});

const NOTICE_TYPES = ['pil-award', 'pil-exante', 'mk-result', 'sps-iv-result', 'adjil-exante'];
const PROCEDURE_TYPES = [null, 'open', 'neg-wo-call', 'restricted', 'neg-w-call'];
const DIRECT_REASONS = [null, 'match'];
const LOT_FRAMEWORKS = [null, 'none', 'fa-wo-rc', 'fa-mix'];
const OFFERS = [null, 1, 2];
// [concluded, start, end]: no term, 0 days, 380, 381, five years, a start that wins, and a year with a start only.
const TERMS = [
  [null, null, null],
  ['2026-07-01', null, '2026-07-01'],
  ['2027-01-01', null, '2028-01-16'],
  ['2027-01-01', null, '2028-01-17'],
  ['2026-07-01', null, '2031-07-01'],
  ['2026-06-01', '2026-09-01', '2029-09-01'],
  [null, '2026-09-01', '2027-09-01'],
  ['2026-07-01', null, null],
] as const;

/**
 * Every combination of the facts the kind and the mark read (5 x 5 x 2 x 4 x 3
 * x 2 = 1,200 rows), each with one of the terms in turn and a price or none.
 */
const rows = NOTICE_TYPES.flatMap((noticeType) =>
  PROCEDURE_TYPES.flatMap((procedureType) =>
    DIRECT_REASONS.flatMap((directReason) =>
      LOT_FRAMEWORKS.flatMap((lotFramework) =>
        OFFERS.flatMap((offers) =>
          [false, true].map((framework) => ({
            noticeType,
            procedureType,
            directReason,
            lotFramework,
            offers,
            framework,
          }))
        )
      )
    )
  )
).map((facts, index) => {
  const [concluded, contractStart, contractEnd] = TERMS[index % TERMS.length] ?? [null, null, null];
  return award({
    n: index + 1,
    ...facts,
    price: index % 11 === 0 ? null : 1000 + index * 37.5,
    concluded,
    contractStart,
    contractEnd,
  });
});

describe('the SQL and the TypeScript definitions', () => {
  it('agree on the kind, the mark, the term and one year’s part of the price', async () => {
    await database().insert(awards).values(rows);
    const answered = await database()
      .select({
        id: awards.id,
        kind: PROCEDURE_KIND,
        oneTender: sql<boolean>`coalesce(${ONE_TENDER}, false)`,
        termDays: sql<number | null>`${TERM_DAYS}`,
        yearPrice: sql<string | null>`${YEAR_PRICE}`,
      })
      .from(awards);
    expect(answered).toHaveLength(rows.length);
    const byId = new Map(rows.map((row) => [row.id, row]));
    for (const answer of answered) {
      const row = byId.get(answer.id);
      if (row === undefined) throw new Error(`No row ${answer.id}`);
      const kind = procedureKind(row);
      const termDays = contractTermDays(row);
      const part = yearPart({ price: row.price, termDays });
      expect(answer.kind, answer.id).toBe(kind);
      expect(answer.oneTender, answer.id).toBe(
        isOneTender({
          offers: row.offers,
          kind,
          framework: row.framework,
          lotFramework: row.lotFramework,
        })
      );
      expect(answer.termDays === null ? null : Number(answer.termDays), answer.id).toBe(termDays);
      if (part === null) expect(answer.yearPrice, answer.id).toBeNull();
      else expect(Number(answer.yearPrice), answer.id).toBeCloseTo(part, 6);
    }
    // The set reaches every kind, both marks and both kinds of term.
    expect(new Set(answered.map((answer) => answer.kind)).size).toBe(3);
    expect(answered.some((answer) => answer.oneTender)).toBe(true);
    expect(answered.some((answer) => Number(answer.termDays) > 380)).toBe(true);
  });
});

const LEGAL_BASES = [null, 'law-9', 'pil-under'];
const NATURES = [null, 'supplies', 'services', 'works'];
// Around both limits' 95% (39,900 and 161,500), and far from them.
const PRICES = [
  null,
  1000,
  39_899.99,
  39_900,
  41_999,
  45_000,
  161_499.99,
  161_500,
  169_999,
  500_000,
];

const limitRows = LEGAL_BASES.flatMap((legalBasis) =>
  NATURES.flatMap((nature) => PRICES.map((price) => ({ legalBasis, nature, price })))
).map((facts, index) => award({ n: index + 1, ...facts }));

describe('the mark "at the limit"', () => {
  it('is the same in SQL and in TypeScript', async () => {
    await database().insert(awards).values(limitRows);
    const answered = await database()
      .select({ id: awards.id, atLimit: sql<boolean>`coalesce(${AT_LIMIT}, false)` })
      .from(awards);
    expect(answered).toHaveLength(limitRows.length);
    const byId = new Map(limitRows.map((row) => [row.id, row]));
    for (const answer of answered) {
      const row = byId.get(answer.id);
      if (row === undefined) throw new Error(`No row ${answer.id}`);
      expect(answer.atLimit, answer.id).toBe(isAtSmallLimit(row));
    }
    expect(answered.filter((answer) => answer.atLimit).length).toBeGreaterThan(4);
  });
});
