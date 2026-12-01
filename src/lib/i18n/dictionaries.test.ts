import { describe, expect, it } from 'vitest';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import { ru } from '@/lib/i18n/ru';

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
  const others = [
    ['Latvian', new Map(flatten({ value: lv, path: '' }))],
    ['Russian', new Map(flatten({ value: ru, path: '' }))],
  ] as const;

  it.each(others)('have a sentence in %s for every key that English has', (_name, other) => {
    const missing = [...english.keys()].filter((key) => !other.has(key));
    expect(missing).toEqual([]);
  });

  it.each(others)('have no empty sentence in %s', (_name, other) => {
    [...english, ...other].forEach(([key, text]) => expect(text.trim(), key).not.toBe(''));
  });

  it.each(others)('put the same values in a sentence in %s', (_name, other) => {
    english.forEach((text, key) => {
      const translated = other.get(key);
      if (translated === undefined) return;
      expect(placeholders(translated), key).toEqual(placeholders(text));
    });
  });
});
