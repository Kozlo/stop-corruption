/** U+FEFF, the byte order mark: written as a code, since lint refuses the invisible character itself. */
export const BYTE_ORDER_MARK = String.fromCodePoint(0xfeff);

/** A cell that a spreadsheet would read as a formula: `=`, `+`, `-`, `@`, a tab or a carriage return first. */
const FORMULA_START = /^[=+\-@\t\r]/;

/** A cell that has to be quoted (RFC 4180): a comma, a double quote or a line break in it. */
const NEEDS_QUOTES = /[",\r\n]/;

/**
 * One CSV cell. A number is written as it is (a dot before the decimals); null is
 * an empty cell. A text that a spreadsheet would run as a formula gets a `'` in
 * front (a name from the feed is not ours to trust), and a text with a comma, a
 * quote or a line break is quoted, its quotes doubled.
 */
export const csvCell = ({ value }: { value: string | number | null }): string => {
  if (value === null) return '';
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '';
  const safe = FORMULA_START.test(value) ? `'${value}` : value;
  return NEEDS_QUOTES.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

/**
 * A whole CSV file: the lines joined by CRLF (RFC 4180), with a byte order mark
 * first, so that a spreadsheet reads the letters with diacritics as UTF-8.
 */
export const toCsv = ({ lines }: { lines: Array<Array<string | number | null>> }): string =>
  `${BYTE_ORDER_MARK}${lines.map((line) => line.map((value) => csvCell({ value })).join(',')).join('\r\n')}\r\n`;
