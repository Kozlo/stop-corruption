import { describe, expect, it } from 'vitest';
import { AWARD_CSV_COLUMNS } from '@/constants/award-export';
import { awardsCsv, awardsCsvName, awardsFeed } from '@/lib/awards-export';
import { feedQuery, parseAwardsQuery } from '@/lib/awards-query';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import { makeAwardRow } from '@/test-support/award-row';
import { BYTE_ORDER_MARK } from '@/utils/csv';

const cpvNames = { '30192000': 'Office supplies' };

const lines = (csv: string): string[] => csv.replace(BYTE_ORDER_MARK, '').trimEnd().split('\r\n');

describe('awardsCsv', () => {
  it('writes a heading per column in the language, then a line per row', () => {
    const csv = awardsCsv({
      rows: [makeAwardRow(), makeAwardRow({ id: 'a2' })],
      dictionary: lv,
      cpvNames,
    });
    const [headings, ...rows] = lines(csv);
    // A heading with a comma in it is quoted, so this counts the cells, not the commas.
    expect(headings?.match(/("[^"]*"|[^,]+)(,|$)/g)).toHaveLength(AWARD_CSV_COLUMNS.length);
    expect(headings?.startsWith('Lēmuma datums,Pasūtītājs,')).toBe(true);
    expect(rows).toHaveLength(2);
  });

  it('quotes a name with quotes, writes plain numbers and marks in words', () => {
    const [, row] = lines(
      awardsCsv({
        rows: [
          makeAwardRow({ price: 41999.5, atLimit: true, cpv: '30192000-1', title: 'Papīrs, A4' }),
        ],
        dictionary: en,
        cpvNames,
      })
    );
    expect(row).toBe(
      [
        '2026-01-20',
        'Parauga pašvaldība',
        '90000000001',
        'Public bodies',
        '"Sabiedrība ar ierobežotu atbildību ""Paraugs"""',
        '40003000001',
        'Latvian company',
        '1',
        '41999.5',
        'no',
        '3',
        'competition',
        'no',
        'yes',
        '2020-01-15',
        '',
        '',
        '',
        '',
        'https://eis.example/tender/1',
        'a1',
        '30192000-1',
        'Office supplies',
        '"Papīrs, A4"',
      ].join(',')
    );
  });

  it('never names a private person: the name is not stored, the kind is written', () => {
    const [, row] = lines(
      awardsCsv({
        rows: [makeAwardRow({ winnerName: null, winnerCompanyId: null, winnerKind: 'person' })],
        dictionary: en,
        cpvNames,
      })
    );
    expect(row).toContain(',,,private person,');
  });
});

describe('awardsCsvName', () => {
  it('names the view when the filters are exactly one view', () => {
    expect(awardsCsvName({ query: parseAwardsQuery({ limit: '1' }) })).toBe('contracts-limit.csv');
    expect(awardsCsvName({ query: parseAwardsQuery({ winner: 'x' }) })).toBe('contracts.csv');
  });
});

describe('awardsFeed', () => {
  const query = feedQuery(parseAwardsQuery({ single: '1' }));
  const feed = (rows = [makeAwardRow()]) =>
    awardsFeed({
      rows,
      dictionary: en,
      locale: 'en',
      query,
      selfHref: 'https://example.test/api/awards/feed?single=1&lang=en',
      pageHref: 'https://example.test/en?single=1',
    });

  it('names the view, and gives each row its winner, buyer, price and day', () => {
    const xml = feed();
    expect(xml).toContain(`<title>Anti-Corruption: ${en.views.items.single.title}</title>`);
    expect(xml).toContain('<id>urn:uuid:a1</id>');
    expect(xml).toContain('Parauga pašvaldība');
    expect(xml).toContain('Price €8,200 excl. VAT. Tenders: 3. Decision 20/01/2026.');
    expect(xml).toContain('<link rel="alternate" href="https://eis.example/tender/1"/>');
  });

  it('is updated on its newest row, and links a row with no EIS address to the list', () => {
    const xml = feed([
      makeAwardRow({ decided: '2026-03-01', eisUrl: null }),
      makeAwardRow({ id: 'a2', decided: '2026-02-01' }),
    ]);
    expect(xml).toContain('  <updated>2026-03-01T00:00:00Z</updated>');
    expect(xml).toContain('<link rel="alternate" href="https://example.test/en?single=1"/>');
  });
});
