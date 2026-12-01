import { describe, expect, it } from 'vitest';
import { negotiateLocale } from '@/lib/i18n/negotiate-locale';

describe('negotiateLocale', () => {
  it('gives the default language for no header', () => {
    expect(negotiateLocale({ header: null })).toBe('lv');
    expect(negotiateLocale({ header: '' })).toBe('lv');
  });

  it('gives the first supported language', () => {
    expect(negotiateLocale({ header: 'lv,en;q=0.5' })).toBe('lv');
    expect(negotiateLocale({ header: 'de,lv' })).toBe('lv');
  });

  it('goes by the weights, not the order', () => {
    expect(negotiateLocale({ header: 'en;q=0.3, lv;q=0.9' })).toBe('lv');
  });

  it('reads a region as its language', () => {
    expect(negotiateLocale({ header: 'lv-LV' })).toBe('lv');
    expect(negotiateLocale({ header: 'EN-gb' })).toBe('en');
  });

  it('skips a language that is refused with q=0', () => {
    expect(negotiateLocale({ header: 'lv;q=0, en' })).toBe('en');
    expect(negotiateLocale({ header: 'lv;q=0' })).toBe('lv');
  });

  it('gives the default language when none is supported, or the header is nonsense', () => {
    expect(negotiateLocale({ header: 'de, fr;q=0.8' })).toBe('lv');
    expect(negotiateLocale({ header: '*' })).toBe('lv');
    expect(negotiateLocale({ header: ';;;,,q=' })).toBe('lv');
  });

  it('treats a weight that is not a number as no preference', () => {
    expect(negotiateLocale({ header: 'lv;q=high, en' })).toBe('en');
  });
});
