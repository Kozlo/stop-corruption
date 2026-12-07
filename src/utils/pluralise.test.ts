import { describe, expect, it } from 'vitest';
import { pluralise } from '@/utils/pluralise';

const ENGLISH = { one: '{count} item', other: '{count} items' };
const LATVIAN = { zero: '{count} vienību', one: '{count} vienība', other: '{count} vienības' };

const RUSSIAN = {
  one: '{count} год',
  few: '{count} года',
  many: '{count} лет',
  other: '{count} года',
};

describe('pluralise', () => {
  it('uses the one form for 1 and the other form for the rest, in English', () => {
    expect(pluralise({ forms: ENGLISH, count: 1, locale: 'en' })).toBe('1 item');
    expect(pluralise({ forms: ENGLISH, count: 2, locale: 'en' })).toBe('2 items');
    expect(pluralise({ forms: ENGLISH, count: 11, locale: 'en' })).toBe('11 items');
  });

  it('says 0 items in English: its 0 is the other form, there is no zero form', () => {
    expect(pluralise({ forms: ENGLISH, count: 0, locale: 'en' })).toBe('0 items');
  });

  it('uses the zero form for 0 and the teens in Latvian', () => {
    expect(pluralise({ forms: LATVIAN, count: 0, locale: 'lv' })).toBe('0 vienību');
    expect(pluralise({ forms: LATVIAN, count: 11, locale: 'lv' })).toBe('11 vienību');
    expect(pluralise({ forms: LATVIAN, count: 20, locale: 'lv' })).toBe('20 vienību');
  });

  it('uses the one form for 1, 21 and 31 in Latvian, but not 11', () => {
    expect(pluralise({ forms: LATVIAN, count: 1, locale: 'lv' })).toBe('1 vienība');
    expect(pluralise({ forms: LATVIAN, count: 21, locale: 'lv' })).toBe('21 vienība');
    expect(pluralise({ forms: LATVIAN, count: 31, locale: 'lv' })).toBe('31 vienība');
  });

  it('uses the other form for the rest in Latvian', () => {
    expect(pluralise({ forms: LATVIAN, count: 2, locale: 'lv' })).toBe('2 vienības');
    expect(pluralise({ forms: LATVIAN, count: 9, locale: 'lv' })).toBe('9 vienības');
  });

  it('falls back to the other form when a language has a category the forms lack', () => {
    expect(pluralise({ forms: ENGLISH, count: 0, locale: 'lv' })).toBe('0 items');
  });

  it('uses the few and many forms in Russian: 2 to 4 years, 5 to 20 and 25 years', () => {
    expect(pluralise({ forms: RUSSIAN, count: 1, locale: 'ru' })).toBe('1 год');
    expect(pluralise({ forms: RUSSIAN, count: 3, locale: 'ru' })).toBe('3 года');
    expect(pluralise({ forms: RUSSIAN, count: 5, locale: 'ru' })).toBe('5 лет');
    expect(pluralise({ forms: RUSSIAN, count: 12, locale: 'ru' })).toBe('12 лет');
    expect(pluralise({ forms: RUSSIAN, count: 22, locale: 'ru' })).toBe('22 года');
  });
});
