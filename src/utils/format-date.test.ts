import { describe, expect, it } from 'vitest';
import {
  formatCount,
  formatDate,
  formatEuros,
  formatPercent,
  formatTimes,
} from '@/utils/format-date';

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

describe('formatTimes', () => {
  it('chooses its digits after rounding', () => {
    expect(formatTimes({ times: 9.96, locale: 'en' })).toBe('10');
    expect(formatTimes({ times: 9.94, locale: 'en' })).toBe('9.9');
    expect(formatTimes({ times: 2.5, locale: 'en' })).toBe('2.5');
    expect(formatTimes({ times: 12.4, locale: 'en' })).toBe('12');
    expect(formatTimes({ times: 2.5, locale: 'lv' })).toBe('2,5');
  });
});

describe('formatPercent', () => {
  it('never reads 100% unless it is all, nor 0% unless it is none', () => {
    expect(formatPercent({ share: 199 / 200, locale: 'en' })).toBe('99%');
    expect(formatPercent({ share: 1 / 300, locale: 'en' })).toBe('1%');
    expect(formatPercent({ share: 1, locale: 'en' })).toBe('100%');
    expect(formatPercent({ share: 0, locale: 'en' })).toBe('0%');
    expect(formatPercent({ share: 0.38, locale: 'en' })).toBe('38%');
  });
});

describe('formatCount', () => {
  it('groups from four digits in each language', () => {
    expect(formatCount({ count: 8200, locale: 'lv' })).toBe('8 200');
    expect(formatCount({ count: 84655, locale: 'en' })).toBe('84,655');
    expect(formatCount({ count: 84655, locale: 'ru' })).toBe('84 655');
  });

  it('leaves a small count as it is', () => {
    expect(formatCount({ count: 7, locale: 'lv' })).toBe('7');
  });
});
