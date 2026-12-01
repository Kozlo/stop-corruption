import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';

const FOLDER = new URL('../../test-fixtures/', import.meta.url);
const WEIGHTS = [1, 6, 3, 7, 9, 10, 5, 8, 4, 2];

const files = readdirSync(FOLDER, { recursive: true, encoding: 'utf8' }).filter((name) =>
  /\.\w+$/.test(name)
);

const textOf = (name: string): string => {
  const bytes = readFileSync(new URL(name, FOLDER));
  return (name.endsWith('.gz') ? gunzipSync(bytes) : bytes).toString('utf8');
};

/** Whether the last digit is the one a personal code with these ten digits would have. */
const hasCheckDigit = (code: string): boolean => {
  const sum = WEIGHTS.reduce((total, weight, index) => total + weight * Number(code[index]), 0);
  return (1101 - sum) % 11 === Number(code[10]);
};

/** Every text of a personal code's shape: company numbers start at 40, telephones with a plus. */
const codesIn = (text: string): string[] =>
  [...text.matchAll(/(?<![\d+])[0-3]\d{5}-?\d{5}(?!\d)/g)].map(([code]) => code.replace('-', ''));

describe('the day files are made up', () => {
  it('knows the check digit of a personal code', () => {
    expect(hasCheckDigit('00000000001')).toBe(true);
    expect(hasCheckDigit('00000000000')).toBe(false);
  });

  it.each(files)('%s', (name) => {
    const text = textOf(name);
    const emails = text.match(/[\w.+-]+@[\w.-]+/g) ?? [];
    expect(emails.filter((email) => !email.endsWith('@example.test'))).toEqual([]);
    expect(codesIn(text).filter(hasCheckDigit)).toEqual([]);
  });
});
