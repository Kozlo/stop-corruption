import { describe, expect, it } from 'vitest';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';

/** Every sentence in a dictionary with the path to it: `items.summary.one`. */
const flatten = ({ value, path }: { value: unknown; path: string }): Array<[string, string]> => {
  if (typeof value === 'string') return [[path, value]];
  if (typeof value !== 'object' || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) =>
    flatten({ value: child, path: path ? `${path}.${key}` : key })
  );
};

const placeholders = (text: string): string[] =>
  [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1] ?? '').sort();

describe('the dictionaries', () => {
  const english = new Map(flatten({ value: en, path: '' }));
  const latvian = new Map(flatten({ value: lv, path: '' }));

  it('have a sentence for every key that English has', () => {
    const missing = [...english.keys()].filter((key) => !latvian.has(key));
    expect(missing).toEqual([]);
  });

  it('have no empty sentence', () => {
    [...english, ...latvian].forEach(([key, text]) => expect(text.trim(), key).not.toBe(''));
  });

  it('put the same values in a sentence in every language', () => {
    english.forEach((text, key) => {
      const translated = latvian.get(key);
      if (translated === undefined) return;
      expect(placeholders(translated), key).toEqual(placeholders(text));
    });
  });
});
