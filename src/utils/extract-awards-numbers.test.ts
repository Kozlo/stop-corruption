import { describe, expect, it } from 'vitest';
import { noticeWith, partyRow } from '@/test-support/notice-builder';
import { extractDay } from '@/utils/extract-awards';

const buyerRow = (organizationData: Record<string, unknown>) =>
  extractDay({
    notices: [
      noticeWith({
        party: { name: 'SIA "Paraugs"', companyId: '40003000001' },
        notice: { organizationData },
      }),
    ],
    day: '2025-02-04',
  }).awards[0];

/** The ways a number of six and five digits is written. */
const spellings = ({ first, last }: { first: string; last: string }): string[] => [
  `${first}${last}`,
  `${first}-${last}`,
  `${first} ${last}`,
  `${first} - ${last}`,
  `${first}\u2013${last}`,
  `LV${first}${last}`,
  `LV-${first}-${last}`,
  `lv ${first} ${last}`,
];

describe('a personal code is one however it is spaced', () => {
  const codes = [
    ...spellings({ first: '010190', last: '12345' }),
    ...spellings({ first: '321234', last: '56789' }),
  ];

  it.each(codes)('a winner: %s', (companyId) => {
    expect(partyRow({ name: 'Paraugs Paraudziņš', companyId })).toMatchObject({
      winnerKind: 'person',
      winnerName: null,
      winnerSearch: null,
      winnerCompanyId: null,
    });
  });

  it.each(codes)('a buyer: %s', (identifier) => {
    expect(buyerRow({ name: 'Paraugs Paraudziņš', identifier })).toMatchObject({
      authorityName: null,
      authoritySearch: null,
      authorityId: null,
    });
  });
});

describe('a company number is one however it is spaced', () => {
  const numbers = spellings({ first: '400030', last: '00001' });

  it.each(numbers)('a winner, stored and looked up by its eleven digits: %s', (companyId) => {
    const day = extractDay({
      notices: [noticeWith({ party: { name: 'SIA "Paraugs"', companyId } })],
      day: '2025-02-04',
    });
    expect(day.awards[0]).toMatchObject({
      winnerKind: 'company',
      winnerName: 'SIA "Paraugs"',
      winnerCompanyId: '40003000001',
    });
    expect(day.companyIds).toEqual(['40003000001']);
  });

  it.each(numbers)('a buyer: %s', (identifier) => {
    expect(buyerRow({ name: 'Parauga pašvaldība', identifier })).toMatchObject({
      authorityName: 'Parauga pašvaldība',
      authorityId: '40003000001',
    });
  });

  it('a buyer with no number has none', () => {
    expect(buyerRow({ name: 'Parauga pašvaldība', identifier: null })?.authorityId).toBeNull();
  });
});

const winner = ({ countryCode, companyId }: { countryCode: string | null; companyId: string }) =>
  partyRow({ name: 'Paraugs', countryCode, companyId });

describe('a personal code is one in other words and signs too', () => {
  const written = [
    '010190/12345',
    '010190.12345',
    '010190_12345',
    'p.k. 010190/12345',
    'pk010190-12345',
    'personas kods: 321234 - 56789 (Paraugs)',
    'p.k. 01019012345',
    'Paraugs, 32123456789',
  ];

  it.each(written)('a winner and a buyer: %s', (id) => {
    expect(partyRow({ name: 'Paraugs', companyId: id })).toMatchObject({
      winnerKind: 'person',
      winnerName: null,
      winnerCompanyId: null,
    });
    expect(buyerRow({ name: 'Paraugs', identifier: id })).toMatchObject({
      authorityName: null,
      authorityId: null,
    });
  });

  it('is not a part of a longer number, or of a word', () => {
    const others = [
      '7010190/12345',
      '010190/123456',
      'Nr. 701019012345',
      'Nr. 010190123456',
      'FR32123456789',
      'Nr. 400030/00001',
      'Nr. 40003000001',
      // Six digits that are no date, and a telephone number.
      'HRB 123456/80331',
      '40003000001, tel. +37120000000',
    ];
    for (const id of others) {
      expect(partyRow({ name: 'Paraugs', companyId: id })).toMatchObject({
        winnerKind: 'company',
        winnerCompanyId: id,
      });
      expect(buyerRow({ name: 'Paraugs', identifier: id })?.authorityId).toBe(id);
    }
  });
});

describe('a winner from another country', () => {
  it.each([
    ['FRA', '32 123 456 789'],
    ['FRA', 'FR 32123456789'],
    ['FRA', '82 123 456 789'],
    ['AUS', '12 345 678 901'],
    ['ITA', 'IT-01234567890'],
  ])('keeps a company number as it is written: %s %s', (countryCode, companyId) => {
    expect(winner({ countryCode, companyId })).toMatchObject({
      winnerKind: 'foreign',
      winnerName: 'Paraugs',
      winnerCompanyId: companyId,
    });
  });

  it.each(['01019012345', '010190-12345', '010190 12345', 'p.k. 010190/12345'])(
    'is a person by a Latvian personal code: %s',
    (companyId) => {
      expect(winner({ countryCode: 'POL', companyId })).toMatchObject({
        winnerKind: 'person',
        winnerName: null,
        winnerCompanyId: null,
      });
    }
  );

  it('is read as a Latvian one when the notice names no country', () => {
    expect(winner({ countryCode: null, companyId: '0101 9012345' })?.winnerKind).toBe('person');
    expect(winner({ countryCode: null, companyId: '4000 300 0001' })).toMatchObject({
      winnerKind: 'company',
      winnerCompanyId: '40003000001',
    });
  });
});

describe('a winner from Estonia or Lithuania', () => {
  // Made up: the first of January and a serial of zeros. The last digit is the right check
  // digit, from the first sum, from the second, and where the second gives 10 too.
  const FIRST_SUM = '60501010000';
  const SECOND_SUM = '50501010001';
  const NEITHER_SUM = '66801010000';

  it.each(['EST', 'LTU'])('is a person by a personal number of %s', (countryCode) => {
    for (const companyId of [FIRST_SUM, SECOND_SUM, NEITHER_SUM, '605 01010000', '010190 12345']) {
      expect(winner({ countryCode, companyId })).toMatchObject({
        winnerKind: 'person',
        winnerName: null,
        winnerCompanyId: null,
      });
    }
  });

  it.each([
    ['EST', 'EE'],
    ['EST', 'EST '],
    ['EST', 'ee-'],
    ['LTU', 'LT'],
    ['LTU', 'LTU-'],
    ['LTU', 'lt '],
  ])('is a person by it with the country in front: %s, %s', (countryCode, front) => {
    for (const number of [FIRST_SUM, '38001011234', '380 01011234']) {
      expect(winner({ countryCode, companyId: `${front}${number}` })?.winnerKind).toBe('person');
    }
  });

  it('is a company by the number of one: eight digits in Estonia, nine in Lithuania', () => {
    expect(winner({ countryCode: 'EST', companyId: '10000001' })).toMatchObject({
      winnerKind: 'foreign',
      winnerName: 'Paraugs',
      winnerCompanyId: '10000001',
    });
    expect(winner({ countryCode: 'EST', companyId: 'EE10000001' })?.winnerCompanyId).toBe(
      'EE10000001'
    );
    expect(winner({ countryCode: 'LTU', companyId: '300000001' })?.winnerKind).toBe('foreign');
  });

  it('is a company by a Latvian number, as a company or a branch in Latvia has', () => {
    // The first holds no day; the second would be a day, in the years 1900 to 1909; the third
    // would be one too, and its last digit is not a personal number's.
    for (const companyId of ['50003001234', '40103291234', '50203151234']) {
      for (const countryCode of ['EST', 'LTU']) {
        expect(winner({ countryCode, companyId })).toMatchObject({
          winnerKind: 'foreign',
          winnerCompanyId: companyId,
        });
      }
    }
  });

  it('is told by its country: the same digits elsewhere are a company number', () => {
    expect(winner({ countryCode: 'LVA', companyId: FIRST_SUM })?.winnerKind).toBe('company');
    expect(winner({ countryCode: 'POL', companyId: FIRST_SUM })?.winnerKind).toBe('foreign');
  });
});
