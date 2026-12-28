import { describe, expect, it } from 'vitest';
import { toNameSearch } from '@/utils/name-search';

describe('toNameSearch', () => {
  it.each([
    ['SIA "PARAUGA BŪVE"', 'parauga buve'],
    ['SIA"Parauga Būve"', 'parauga buve'],
    ['sia Parauga būve', 'parauga buve'],
    ['Parauga būve, SIA', 'parauga buve'],
    ['AS „Paraugs”', 'paraugs'],
    ['VSIA "Parauga slimnīca"', 'parauga slimnica'],
  ])('leaves the short legal form and the outer quotes out of %s', (text, searched) => {
    expect(toNameSearch({ text })).toBe(searched);
  });

  it('keeps a word that only starts or ends like a form, and quotes inside the text', () => {
    expect(toNameSearch({ text: 'Asfalts' })).toBe('asfalts');
    expect(toNameSearch({ text: 'Parauga Asia' })).toBe('parauga asia');
    expect(toNameSearch({ text: 'dome "Paraugs" filiāle' })).toBe('dome "paraugs" filiale');
  });

  it('keeps a text that is nothing but a form, and gives nothing for nothing', () => {
    expect(toNameSearch({ text: 'SIA' })).toBe('sia');
    expect(toNameSearch({ text: '"' })).toBe('"');
    expect(toNameSearch({ text: ' ' })).toBe('');
  });
});
