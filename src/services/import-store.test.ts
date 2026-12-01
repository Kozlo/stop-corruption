import { drizzle } from 'drizzle-orm/neon-http';
import { describe, expect, it } from 'vitest';
import {
  awardStatements,
  dayStatement,
  replacementStatement,
  supersedeStatement,
} from '@/services/import-store';
import type { AwardRecord } from '@/types/import';

// A database object with no connection: `toSQL()` builds the statement and sends nothing.
const db = drizzle.mock();

const row = (n: number): AwardRecord => ({
  id: `n:${n}`,
  noticeId: '11111111-1111-4111-8111-111111111111',
  procedureId: null,
  noticeType: 'pil-award',
  day: '2025-01-01',
  decided: null,
  authorityName: 'A',
  authoritySearch: 'a',
  authorityId: null,
  buyerKind: 'public',
  winnerName: null,
  winnerSearch: null,
  winnerCompanyId: null,
  winnerKind: 'person',
  price: null,
  framework: false,
  offers: null,
  euFunded: null,
  cancelled: false,
  current: true,
  eisUrl: null,
  lowestOffer: null,
  highestOffer: null,
});

describe('the awards upsert', () => {
  const [statement] = awardStatements({ db, rows: [row(1)] });
  const { sql } = statement?.toSQL() ?? { sql: '' };

  it('is one insert keyed on the row id', () => {
    expect(sql).toMatch(/^insert into "awards" /);
    expect(sql).toContain('on conflict ("id") do update set');
  });

  it('writes every column again on a conflict but the key and `current`', () => {
    const set = sql.slice(sql.indexOf('do update set'));
    expect(set).toContain('"winner_search" = excluded."winner_search"');
    expect(set).toContain('"authority_search" = excluded."authority_search"');
    expect(set).toContain('"price" = excluded."price"');
    expect(set).not.toContain('"current"');
    expect(set).not.toMatch(/"id" =/);
  });

  it('cuts a large day into chunks, none past the parameter limit', () => {
    const statements = awardStatements({
      db,
      rows: Array.from({ length: 1201 }, (_, i) => row(i)),
    });
    expect(statements.length).toBe(3);
    for (const one of statements) expect(one.toSQL().params.length).toBeLessThan(65_535);
  });

  it('makes no statement for no rows', () => {
    expect(awardStatements({ db, rows: [] })).toEqual([]);
  });
});

describe('the other statements', () => {
  it('records the replacements, and a known pair again changes nothing', () => {
    const { sql, params } = replacementStatement({
      db,
      rows: [{ oldNoticeId: 'a', newNoticeId: 'b' }],
    }).toSQL();
    expect(sql).toContain('insert into "replacements"');
    expect(sql).toContain('on conflict do nothing');
    expect(params).toEqual(['a', 'b']);
  });

  it('sets the rows of the replaced notices to not current, only those that are current', () => {
    const { sql, params } = supersedeStatement({ db, ids: ['x', 'y'] }).toSQL();
    expect(sql).toBe(
      'update "awards" set "current" = $1 where "awards"."current" and "awards"."notice_id" in ($2, $3)'
    );
    expect(params).toEqual([false, 'x', 'y']);
  });

  it('keeps the last good ETag when a day is recorded as failed, and takes the new one when imported', () => {
    const base = { day: '2025-01-01', notices: 0, rows: 0, error: null };
    const failed = dayStatement({
      db,
      record: { ...base, status: 'failed', etag: null, error: 'x' },
    }).toSQL();
    expect(failed.sql).toContain('"etag" = "import_days"."etag"');
    const imported = dayStatement({
      db,
      record: { ...base, status: 'imported', etag: '"e"' },
    }).toSQL();
    expect(imported.sql).toContain('"etag" = $');
    expect(imported.params).toContain('"e"');
  });
});
