import { describe, expect, it } from 'vitest';
import { registrationNumber } from '@/utils/registration-number';

describe('registrationNumber', () => {
  it.each([
    ['as it is', '40003000001'],
    ['spaces', '4000 300 0001'],
    ['a space that does not break', '40003\u00a0000001'],
    ['a dash', '400030-00001'],
    ['an en dash', '400030\u201300001'],
    ['a dash that does not break', '400030\u201100001'],
    ['a minus sign', '400030\u221200001'],
    ['a soft hyphen', '400030\u00ad00001'],
    ['the country before it', 'LV40003000001'],
    ['the country and a dash', 'LV-40003000001'],
    ['the country and a space, in lower case', 'lv 40003000001'],
    ['all of it at once', ' LV \u2013 4000 3000-001 '],
  ])('is the eleven digits: %s', (_name, id) => {
    expect(registrationNumber({ id })).toBe('40003000001');
  });

  it('leaves a number of another shape as it is written', () => {
    for (const id of ['DE342540558', 'EU-123A', '12 345 678', 'LV-1234', '4000300000', 'LV', '']) {
      expect(registrationNumber({ id })).toBe(id);
    }
    expect(registrationNumber({ id: '40003000001 (LV)' })).toBe('40003000001 (LV)');
    expect(registrationNumber({ id: 'LVLV40003000001' })).toBe('LVLV40003000001');
  });
});
