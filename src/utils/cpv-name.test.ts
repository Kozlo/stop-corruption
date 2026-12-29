import { describe, expect, it } from 'vitest';
import { CPV_GROUPS } from '@/constants/awards';
import en from '@/lib/cpv/en.json';
import lv from '@/lib/cpv/lv.json';
import ru from '@/lib/cpv/ru.json';
import { cpvGroupOptions, cpvName } from '@/utils/cpv-name';

const names = { '30000000': 'Machines', '30190000': 'Office things', '30192000': 'Supplies' };

describe('cpvName', () => {
  it('gives the code’s own name, with or without its check digit', () => {
    expect(cpvName({ code: '30192000-1', names })).toBe('Supplies');
    expect(cpvName({ code: '30192000', names })).toBe('Supplies');
  });

  it('gives the nearest wider group’s name to a code that has none', () => {
    expect(cpvName({ code: '30193000-8', names })).toBe('Office things');
    expect(cpvName({ code: '30200000-1', names })).toBe('Machines');
  });

  it('gives null for no code, another group, and text that is no code', () => {
    for (const code of [null, '', '45000000-7', '3019', 'paper', '30192000-12']) {
      expect(cpvName({ code, names })).toBeNull();
    }
  });
});

describe('the names of each language', () => {
  const main = (file: Record<string, string>) =>
    Object.keys(file)
      .filter((code) => code.endsWith('000000'))
      .map((code) => code.slice(0, 2))
      .sort();

  it.each([
    ['English', en],
    ['Latvian', lv],
    ['Russian', ru],
  ])('has in %s exactly the main groups of the filter, none without a name', (_name, file) => {
    expect(main(file)).toEqual([...CPV_GROUPS]);
    expect(Object.values(file).every((name) => name.trim() !== '')).toBe(true);
  });

  it('has the same codes in Latvian and English, and every group of three digits in Russian', () => {
    expect(Object.keys(lv)).toEqual(Object.keys(en));
    expect(Object.keys(ru)).toEqual(Object.keys(en).filter((code) => code.endsWith('00000')));
  });
});

describe('cpvGroupOptions', () => {
  it('lists every main group in the language’s own alphabetical order', () => {
    const labels = cpvGroupOptions({ names: lv, locale: 'lv' }).map(({ label }) => label);
    expect(labels).toHaveLength(CPV_GROUPS.length);
    // Ā counts as A and Č comes after C: not the order of the characters' codes.
    expect(labels).toEqual([...labels].sort((a, b) => a.localeCompare(b, 'lv')));
    expect(labels[0]).toMatch(/^[AĀ]/);
  });
});
