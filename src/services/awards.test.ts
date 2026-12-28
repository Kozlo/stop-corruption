import { drizzle } from 'drizzle-orm/neon-http';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AWARD_SORTS, AWARDS_PAGE_SIZE } from '@/constants/awards';
import { countAwards, listAwards, selectAwardsPage } from '@/services/awards';
import { makeAwardRow } from '@/test-support/award-row';
import type { AwardsQuery } from '@/types/award';

// A database object with no connection: `toSQL()` builds the statement and
// sends nothing. The tests read the SQL and its parameters.
const db = drizzle.mock();

vi.mock('@/lib/db', () => ({ getDb: () => db }));

const ALL: AwardsQuery = { authority: '', winner: '', sort: 'decided', direction: 'desc', page: 1 };

const LISTED = '"awards"."current" and not "awards"."cancelled"';

const pageSql = (changes: Partial<AwardsQuery>) => {
  const query = { ...ALL, ...changes };
  return selectAwardsPage({ db, query, page: query.page }).toSQL();
};

/**
 * The text between `where` and `order by`, and the parameters that belong to
 * it, numbered from $1 (the select list has parameters of its own before it).
 */
const filterOf = (changes: Partial<AwardsQuery>) => {
  const { sql, params } = pageSql(changes);
  const found = /"report" on true where (.*) order by/.exec(sql)?.[1] ?? '';
  const used = (found.match(/\$(\d+)/g) ?? []).map((mark) => params[Number(mark.slice(1)) - 1]);
  let next = 0;
  return { where: found.replace(/\$\d+/g, () => `$${(next += 1)}`), params: used };
};

const orderOf = (changes: Partial<AwardsQuery>) =>
  /"report" on true .* order by (.*) limit/.exec(pageSql(changes).sql)?.[1];

describe('the filter', () => {
  it('lists only current, not cancelled awards when nothing is set', () => {
    expect(filterOf({})).toEqual({ where: LISTED, params: [] });
  });

  it('matches the authority anywhere in its search text, without regard to case or diacritics', () => {
    expect(filterOf({ authority: 'Rīgas  DOME' })).toEqual({
      where: `(${LISTED} and "awards"."authority_search" ilike $1)`,
      params: ['%rigas dome%'],
    });
  });

  it('matches the winner the same way', () => {
    expect(filterOf({ winner: 'BŪVE' })).toEqual({
      where: `(${LISTED} and "awards"."winner_search" ilike $1)`,
      params: ['%buve%'],
    });
  });

  it('looks for the one search field in either name, beside the other filters', () => {
    expect(filterOf({ name: 'Rīgas  DOME', winner: 'būve' })).toEqual({
      where: `(${LISTED} and ("awards"."authority_search" ilike $1 or "awards"."winner_search" ilike $2) and "awards"."winner_search" ilike $3)`,
      params: ['%rigas dome%', '%rigas dome%', '%buve%'],
    });
    expect(filterOf({ name: '  ' })).toEqual({ where: LISTED, params: [] });
  });

  it('finds "Rigas satiksme" as it finds "Rīgas satiksme"', () => {
    expect(filterOf({ winner: 'Rigas satiksme' })).toEqual(filterOf({ winner: 'Rīgas satiksme' }));
  });

  it('sets no filter for a name that normalizes to nothing', () => {
    expect(filterOf({ winner: '\u0301' })).toEqual({ where: LISTED, params: [] });
  });

  it('takes % and _ in a name as letters, never as wildcards, and keeps the text out of the SQL', () => {
    const { where, params } = filterOf({ winner: "50%_OFF\\'; drop table awards; --" });
    expect(where).toBe(`(${LISTED} and "awards"."winner_search" ilike $1)`);
    expect(params).toEqual(["%50\\%\\_off\\\\'; drop table awards; --%"]);
  });

  it('applies a price range, both ends included', () => {
    expect(filterOf({ priceMin: 1000, priceMax: 50000 })).toEqual({
      where: `(${LISTED} and "awards"."price" >= $1 and "awards"."price" <= $2)`,
      params: ['1000', '50000'],
    });
  });

  it('applies a price of zero as a limit, not as unset', () => {
    expect(filterOf({ priceMin: 0 }).where).toBe(`(${LISTED} and "awards"."price" >= $1)`);
  });

  it('applies one end of a range alone', () => {
    expect(filterOf({ priceMax: 10 }).where).toBe(`(${LISTED} and "awards"."price" <= $1)`);
    expect(filterOf({ offersMin: 2 }).where).toBe(`(${LISTED} and "awards"."offers" >= $1)`);
  });

  it('applies an offers range', () => {
    expect(filterOf({ offersMin: 1, offersMax: 1 })).toEqual({
      where: `(${LISTED} and "awards"."offers" >= $1 and "awards"."offers" <= $2)`,
      params: [1, 1],
    });
  });

  it('applies a decision date range', () => {
    expect(filterOf({ from: '2025-01-01', to: '2025-12-31' })).toEqual({
      where: `(${LISTED} and "awards"."decided" >= $1 and "awards"."decided" <= $2)`,
      params: ['2025-01-01', '2025-12-31'],
    });
  });

  it('applies the kind of buyer', () => {
    expect(filterOf({ buyerKind: 'project' })).toEqual({
      where: `(${LISTED} and "awards"."buyer_kind" = $1)`,
      params: ['project'],
    });
  });

  it.each([
    ['6m', '6 months'],
    ['1y', '1 year'],
    ['2y', '2 years'],
  ] as const)('keeps a winner registered less than %s before the decision', (age, interval) => {
    expect(filterOf({ age })).toEqual({
      where: `(${LISTED} and "companies"."registered" > "awards"."decided" - $1::interval)`,
      params: [interval],
    });
  });

  it('matches a winner and a buyer by exact id, with the id as a parameter', () => {
    const { where, params } = filterOf({ winnerId: '40000000001', authorityId: '90000000001' });
    expect(where).toContain('"winner_company_id" = $1');
    expect(where).toContain('"authority_id" = $2');
    expect(params).toEqual(['40000000001', '90000000001']);
  });

  it('combines every filter with and', () => {
    const { where, params } = filterOf({
      authority: 'a',
      winner: 'w',
      priceMin: 1,
      priceMax: 2,
      offersMin: 3,
      offersMax: 4,
      from: '2024-01-01',
      to: '2024-02-01',
      buyerKind: 'service',
      age: '2y',
    });
    expect(where?.split(' and ')).toHaveLength(12);
    expect(params).toEqual([
      '%a%',
      '%w%',
      '1',
      '2',
      3,
      4,
      '2024-01-01',
      '2024-02-01',
      'service',
      '2 years',
    ]);
  });

  it('counts with the same filter as the page', () => {
    const query: AwardsQuery = { ...ALL, winner: 'w', priceMin: 5, age: '6m' };
    const counted = countAwards({ db, query }).toSQL();
    const paged = filterOf(query);
    expect(counted.sql).toBe(
      `select count(*) from "awards" left join "companies" on "companies"."company_id" = "awards"."winner_company_id" where ${paged.where}`
    );
    expect(counted.params).toEqual(paged.params);
  });
});

describe('the order', () => {
  const COLUMNS = {
    decided: '"awards"."decided"',
    price: '"awards"."price"',
    offers: '"awards"."offers"',
    winner: '"awards"."winner_name"',
    authority: '"awards"."authority_name"',
    registered: '"companies"."registered"',
    turnover: '"report"."turnover"',
  };

  it('is newest decision first by default', () => {
    expect(orderOf({})).toBe('"awards"."decided" desc nulls last, "awards"."id" desc nulls last');
  });

  it.each(
    AWARD_SORTS.filter((sort) => sort !== 'share').flatMap((sort) => [
      [sort, 'asc'] as const,
      [sort, 'desc'] as const,
    ])
  )('sorts by %s %s, ties by id, a missing value last', (sort, direction) => {
    expect(orderOf({ sort, direction })).toBe(
      `${COLUMNS[sort]} ${direction} nulls last, "awards"."id" ${direction} nulls last`
    );
  });
});

describe("the winner's turnover", () => {
  it('orders by the share with a missing value last, in either direction', () => {
    for (const direction of ['asc', 'desc'] as const) {
      const order = orderOf({ sort: 'share', direction }) ?? '';
      expect(order).toMatch(new RegExp(`^case when .* end ${direction} nulls last, `));
    }
  });

  it('looks reports up for the page always and for the count only when the share filter is set', () => {
    expect(pageSql({}).sql).toContain('left join lateral');
    expect(countAwards({ db, query: ALL }).toSQL().sql).not.toContain('company_reports');
    expect(countAwards({ db, query: { ...ALL, share: 'half' } }).toSQL().sql).toContain(
      'left join lateral'
    );
  });

  it('puts the multiplied comparison in the filter, never a division, and keeps the factors as parameters', () => {
    const { where, params } = filterOf({ share: 'double' });
    expect(where).toContain('"awards"."price" * $');
    expect(where).not.toContain('/');
    // The report's age, the longest term compared whole, then the long and the short comparison.
    expect(params).toEqual([24, 380, 365.25, 1, 2, 1, 2]);
  });
});

describe('the kind of procedure and the mark', () => {
  it('filters by the kind, with the kind as a parameter', () => {
    const { where, params } = filterOf({ procedure: 'direct' });
    expect(where).toMatch(/^\(.* and \(case when .* end\) = \$3\)$/);
    expect(params).toEqual(['neg-wo-call', '%-exante', 'direct']);
  });

  it('filters by the mark only when it is set', () => {
    expect(filterOf({ single: false })).toEqual({ where: LISTED, params: [] });
    const { where } = filterOf({ single: true });
    expect(where).toContain('"awards"."offers" = 1');
    expect(where).toContain('coalesce("awards"."lot_framework", $');
  });

  it('counts with either filter and never looks the reports up for them', () => {
    const query: AwardsQuery = { ...ALL, procedure: 'competition', single: true };
    const counted = countAwards({ db, query }).toSQL();
    expect(counted.sql).not.toContain('company_reports');
    expect(counted.params).toEqual(filterOf(query).params);
  });
});

describe('the page', () => {
  it('takes 25 rows from the start for page 1', () => {
    const { sql, params } = pageSql({});
    expect(sql).toMatch(/ limit \$\d+$/);
    expect(params.at(-1)).toEqual(AWARDS_PAGE_SIZE);
  });

  it('skips the pages before the one asked for', () => {
    const { sql, params } = pageSql({ page: 3 });
    expect(sql).toMatch(/ limit \$\d+ offset \$\d+$/);
    expect(params.slice(-2)).toEqual([AWARDS_PAGE_SIZE, 50]);
  });

  it('reads the row with the registration date and the age, through a left join', () => {
    const { sql } = pageSql({});
    expect(sql).toContain(
      'from "awards" left join "companies" on "companies"."company_id" = "awards"."winner_company_id"'
    );
    expect(sql).toContain('"awards"."decided" - "companies"."registered"');
  });
});

describe('listAwards', () => {
  const ROW = makeAwardRow({ id: 'n:l:c:w:0' });

  type Statement = { toSQL: () => { sql: string; params: unknown[] } };

  /** The statements the `call`-th batch was given, as SQL. */
  const batchSqls = ({ batch, call }: { batch: { mock: { calls: unknown[][] } }; call: number }) =>
    (batch.mock.calls[call]?.[0] as Statement[]).map((statement) => statement.toSQL());

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('counts and reads the page in one request', async () => {
    const batch = vi.spyOn(db, 'batch').mockResolvedValueOnce([[{ total: 60 }], [ROW]] as never);
    const result = await listAwards({ query: { ...ALL, page: 2 } });
    expect(result).toEqual({ rows: [ROW], total: 60, page: 2, pageCount: 3, pageSize: 25 });
    expect(batch).toHaveBeenCalledOnce();
    const [counted, paged] = batchSqls({ batch, call: 0 });
    expect(counted?.sql).toMatch(/^select count\(\*\)/);
    expect(paged?.params.slice(-2)).toEqual([25, 25]);
  });

  it('gives the last page for a page past the end', async () => {
    const batch = vi
      .spyOn(db, 'batch')
      .mockResolvedValueOnce([[{ total: 30 }], []] as never)
      .mockResolvedValueOnce([[ROW]] as never);
    const result = await listAwards({ query: { ...ALL, page: 9 } });
    expect(result).toEqual({ rows: [ROW], total: 30, page: 2, pageCount: 2, pageSize: 25 });
    expect(batchSqls({ batch, call: 1 })[0]?.params.slice(-2)).toEqual([25, 25]);
  });

  it('gives one empty page when nothing matches', async () => {
    vi.spyOn(db, 'batch').mockResolvedValueOnce([[{ total: 0 }], []] as never);
    expect(await listAwards({ query: ALL })).toEqual({
      rows: [],
      total: 0,
      page: 1,
      pageCount: 1,
      pageSize: 25,
    });
  });
});
