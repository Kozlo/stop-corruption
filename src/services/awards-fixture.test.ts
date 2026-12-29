import { describe, expect, it } from 'vitest';
import { fixtureBuyerPanel, listFixtureAwards } from '@/services/awards-fixture';
import type { AwardsQuery } from '@/types/award';

// The browser checks' made-up rows answer the new filters, the share and the
// buyer's counts by the same rules as the SQL (`awards-*-database.test.ts`).

const ALL: AwardsQuery = { authority: '', winner: '', sort: 'decided', direction: 'desc', page: 1 };

const names = (changes: Partial<AwardsQuery>): string[] =>
  listFixtureAwards({ query: { ...ALL, ...changes, sort: 'winner', direction: 'asc' } }).rows.map(
    (row) => row.winnerName ?? ''
  );

const find = (part: string) => {
  const row = listFixtureAwards({ query: { ...ALL, winner: part } }).rows[0];
  if (row === undefined) throw new Error(`No fixture row for ${part}`);
  return row;
};

describe('the one search field', () => {
  it('finds the text in the buyer’s name or in the winner’s', () => {
    const rows = listFixtureAwards({ query: { ...ALL, name: 'rigas' } }).rows;
    expect(rows.map((row) => row.authorityName).sort()).toEqual([
      'Akciju sabiedrība "Rīgas ūdens"',
      'Rīgas dome',
    ]);
    expect(names({ name: 'royal būve' })).toEqual([find('ROYAL').winnerName]);
  });
});

describe('the fixture filter of what was bought', () => {
  it('keeps the rows of one main group', () => {
    const { rows, total } = listFixtureAwards({ query: { ...ALL, cpv: '45' } });
    expect(total).toBeGreaterThan(0);
    expect(rows.every((row) => row.cpv?.startsWith('45'))).toBe(true);
  });
});

describe('the fixture rows of the kind of procedure and the term', () => {
  it('give each case the kind, the mark and the term it stands for', () => {
    expect(find('KONKURSA PIEGĀDE')).toMatchObject({
      procedureKind: 'competition',
      oneTender: true,
    });
    expect(find('TIEŠĀ PASŪTĪJUMA')).toMatchObject({ procedureKind: 'direct', oneTender: false });
    expect(find('PROJEKTA PIEGĀDE')).toMatchObject({ procedureKind: 'unstated', oneTender: false });
    expect(find('IETVARA DAĻA')).toMatchObject({ procedureKind: 'competition', oneTender: false });
    expect(find('PIECGADU APKOPE').termDays).toBe(1826);
    expect(find('TRĪSGADU APKOPE').termDays).toBe(1096);
    expect(find('BEZTERMIŅA SERVISS').termDays).toBeNull();
  });

  it('answer the two new filters', () => {
    expect(names({ single: true })).toContain(
      'Sabiedrība ar ierobežotu atbildību "KONKURSA PIEGĀDE"'
    );
    expect(names({ single: true }).join()).not.toMatch(/TIEŠĀ|PROJEKTA|IETVARA/);
    expect(names({ procedure: 'direct' })).toEqual([
      'Sabiedrība ar ierobežotu atbildību "TIEŠĀ PASŪTĪJUMA SERVISS"',
    ]);
    expect(names({ procedure: 'unstated' }).join()).toMatch(/PROJEKTA PIEGĀDE/);
    const kinds = (['competition', 'direct', 'unstated'] as const).map(
      (procedure) => listFixtureAwards({ query: { ...ALL, procedure } }).total
    );
    expect(kinds.reduce((sum, count) => sum + count, 0)).toBe(
      listFixtureAwards({ query: ALL }).total
    );
  });

  it('answer "at the limit" and "repeated single tenders"', () => {
    expect(names({ limit: true })).toEqual([
      'Sabiedrība ar ierobežotu atbildību "JAUNAIS SPĒLMANIS"',
    ]);
    const repeated = listFixtureAwards({ query: { ...ALL, repeat: true } });
    expect(repeated.total).toBe(3);
    expect(new Set(repeated.rows.map((row) => row.winnerName))).toEqual(
      new Set(['Sabiedrība ar ierobežotu atbildību "VIENĪGAIS PIEDĀVĀTĀJS"'])
    );
  });

  it('answer "small purchases that add up" with the two parts of one buyer and one company', () => {
    const split = listFixtureAwards({ query: { ...ALL, split: true } });
    expect(split.rows.map((row) => [row.id, row.price])).toEqual([
      ['fixture:70', 26000],
      ['fixture:71', 19500],
    ]);
  });

  it('compare one year’s part of a long contract, and a contract with no end whole', () => {
    const double = names({ share: 'double' }).join();
    expect(double).toMatch(/TRĪSGADU APKOPE/);
    expect(double).toMatch(/BEZTERMIŅA SERVISS/);
    expect(names({ share: 'half' }).join()).not.toMatch(/PIECGADU APKOPE/);
  });

  it('count the sample buyer’s competitions that are not a framework, and the one with one tender', () => {
    const { authorityId } = find('KONKURSA PIEGĀDE');
    if (authorityId === null) throw new Error('The sample buyer has no number');
    expect(fixtureBuyerPanel({ authorityId })).toMatchObject({
      contracts: 5,
      withOffers: 2,
      singleOffer: 1,
    });
  });
});
