import { describe, expect, it } from 'vitest';
import { BYTE_ORDER_MARK, csvCell, toCsv } from '@/utils/csv';

describe('csvCell', () => {
  it('writes a number as it is and null as nothing', () => {
    expect(csvCell({ value: 41999.5 })).toBe('41999.5');
    expect(csvCell({ value: null })).toBe('');
    expect(csvCell({ value: Number.NaN })).toBe('');
  });

  it('quotes a text with a comma, a quote or a line break, doubling its quotes', () => {
    expect(csvCell({ value: 'SIA "Made Up", Riga' })).toBe('"SIA ""Made Up"", Riga"');
    expect(csvCell({ value: 'two\nlines' })).toBe('"two\nlines"');
    expect(csvCell({ value: 'plain' })).toBe('plain');
  });

  it('keeps a spreadsheet from running a text as a formula', () => {
    expect(csvCell({ value: '=HYPERLINK("x")' })).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell({ value: '+1' })).toBe("'+1");
    expect(csvCell({ value: '-1' })).toBe("'-1");
    expect(csvCell({ value: '@sum' })).toBe("'@sum");
  });
});

describe('toCsv', () => {
  it('starts with a byte order mark and ends every line with CRLF', () => {
    expect(
      toCsv({
        lines: [
          ['a', 'b'],
          [1, null],
        ],
      })
    ).toBe(`${BYTE_ORDER_MARK}a,b\r\n1,\r\n`);
  });
});
