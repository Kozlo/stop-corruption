import { describe, expect, it } from 'vitest';
import { formatDate, formatEuros } from '@/utils/format-date';

describe('formatDate', () => {
  it('writes the day in the language, without a shift', () => {
    expect(formatDate({ day: '2026-01-01', locale: 'lv' })).toBe('01.01.2026');
    expect(formatDate({ day: '2026-11-30', locale: 'en' })).toBe('30/11/2026');
    expect(formatDate({ day: '2026-11-30', locale: 'ru' })).toBe('30.11.2026');
  });

  it('writes a dash for no date', () => {
    expect(formatDate({ day: null, locale: 'lv' })).toBe('—');
  });
});

describe('formatEuros', () => {
  it('rounds to whole euros', () => {
    expect(formatEuros({ amount: 42000.4, locale: 'en' })).toBe('€42,000');
  });

  it('groups four digits in every language', () => {
    const spaced = (text: string) => text.replace(/\s/g, ' ');
    expect(spaced(formatEuros({ amount: 8200, locale: 'lv' }))).toBe('8 200 €');
    expect(spaced(formatEuros({ amount: 8200, locale: 'ru' }))).toBe('8 200 €');
    expect(formatEuros({ amount: 8200, locale: 'en' })).toBe('€8,200');
  });
});
