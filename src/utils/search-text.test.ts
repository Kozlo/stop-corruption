import { describe, expect, it } from 'vitest';
import { toSearchText } from '@/utils/search-text';

describe('toSearchText', () => {
  it('drops every Latvian diacritic, in lower and upper case', () => {
    expect(toSearchText({ text: 'āčēģīķļņšūž' })).toBe('acegiklnsuz');
    expect(toSearchText({ text: 'ĀČĒĢĪĶĻŅŠŪŽ' })).toBe('acegiklnsuz');
  });

  it('makes a name typed without diacritics equal the published one', () => {
    expect(toSearchText({ text: 'Rīgas satiksme' })).toBe(toSearchText({ text: 'Rigas satiksme' }));
    expect(toSearchText({ text: 'SIA "Ķekavas Būvnieks"' })).toBe('sia "kekavas buvnieks"');
  });

  it('gives the same result for composed and decomposed input', () => {
    const composed = 'Ā'.normalize('NFC');
    const decomposed = 'Ā'.normalize('NFD');
    expect(toSearchText({ text: composed })).toBe(toSearchText({ text: decomposed }));
  });

  it('keeps Cyrillic letters, lower-cased', () => {
    expect(toSearchText({ text: 'ООО Строитель' })).toBe('ооо строитель');
  });

  it('reads й as и and ё as е, on both sides alike, as their marks are dropped too', () => {
    expect(toSearchText({ text: 'Майский' })).toBe('маискии');
    expect(toSearchText({ text: 'Ёлка' })).toBe('елка');
    expect(toSearchText({ text: 'Майский' })).toBe(toSearchText({ text: 'МАЙСКИЙ' }));
  });

  it('collapses runs of white space and trims the ends', () => {
    expect(toSearchText({ text: '  Rīgas \t\n  satiksme  ' })).toBe('rigas satiksme');
  });

  it('keeps digits and punctuation as they are', () => {
    expect(toSearchText({ text: 'Nr. 40003-12% _x_' })).toBe('nr. 40003-12% _x_');
  });

  it('gives an empty text for one with only marks or space', () => {
    expect(toSearchText({ text: ' ́ ' })).toBe('');
  });
});
