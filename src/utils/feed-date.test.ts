import { describe, expect, it } from 'vitest';
import { feedDateToIso } from '@/utils/feed-date';

describe('feedDateToIso', () => {
  it('turns dd/mm/yyyy into yyyy-mm-dd', () => {
    expect(feedDateToIso({ text: '27/11/2026' })).toBe('2026-11-27');
    expect(feedDateToIso({ text: ' 05/01/2024 ' })).toBe('2024-01-05');
  });

  it('knows a leap day', () => {
    expect(feedDateToIso({ text: '29/02/2024' })).toBe('2024-02-29');
    expect(feedDateToIso({ text: '29/02/2025' })).toBeNull();
  });

  it.each([
    [null],
    [''],
    ['2026-11-27'],
    ['31/04/2026'],
    ['00/01/2026'],
    ['10/13/2026'],
    ['1/1/2026'],
    ['01/01/1900'],
  ])('gives none for %j', (text) => {
    expect(feedDateToIso({ text })).toBeNull();
  });
});
