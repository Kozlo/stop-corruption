import { describe, expect, it } from 'vitest';
import { shortenLegalForm } from '@/utils/shorten-legal-form';

describe('shortenLegalForm', () => {
  it.each([
    ['Sabiedrība ar ierobežotu atbildību "ROYAL BŪVE"', 'SIA "ROYAL BŪVE"'],
    [
      'Valsts sabiedrība ar ierobežotu atbildību "Latvijas Televīzija"',
      'VSIA "Latvijas Televīzija"',
    ],
    ['Akciju sabiedrība "Sadales tīkls"', 'AS "Sadales tīkls"'],
    ['Pilnsabiedrība "Kalējs un partneri"', 'PS "Kalējs un partneri"'],
    ['SABIEDRĪBA AR IEROBEŽOTU ATBILDĪBU "LIELS"', 'SIA "LIELS"'],
  ])('%s', (name, expected) => {
    expect(shortenLegalForm({ name })).toBe(expected);
  });

  it('leaves other names, and a form inside a name, as they are', () => {
    expect(shortenLegalForm({ name: 'Rīgas dome' })).toBe('Rīgas dome');
    expect(shortenLegalForm({ name: 'Biedrība Akciju sabiedrība klubs' })).toBe(
      'Biedrība Akciju sabiedrība klubs'
    );
  });
});
