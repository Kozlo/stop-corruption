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

describe('a winner from Estonia or Lithuania', () => {
  const winner = ({ countryCode, companyId }: { countryCode: string; companyId: string }) =>
    partyRow({ name: 'Paraugs', countryCode, companyId });

  it.each(['EST', 'LTU'])('is a person by a personal number of %s', (countryCode) => {
    for (const companyId of ['41502291234', '60501011234', '605 01011234']) {
      expect(winner({ countryCode, companyId })).toMatchObject({
        winnerKind: 'person',
        winnerName: null,
        winnerCompanyId: null,
      });
    }
  });

  it('is a company by the number of one: eight digits in Estonia, nine in Lithuania', () => {
    expect(winner({ countryCode: 'EST', companyId: '10000001' })).toMatchObject({
      winnerKind: 'foreign',
      winnerName: 'Paraugs',
      winnerCompanyId: '10000001',
    });
    expect(winner({ countryCode: 'LTU', companyId: '300000001' })?.winnerKind).toBe('foreign');
  });

  it('is a company by a Latvian company number, as a branch in Latvia has', () => {
    // The first holds no day; the second would be a day, but in the years 1900 to 1909.
    for (const companyId of ['50003001234', '40103291234']) {
      expect(winner({ countryCode: 'EST', companyId })?.winnerKind).toBe('foreign');
    }
  });

  it('is told by its country: the same digits elsewhere are a company number', () => {
    expect(winner({ countryCode: 'LVA', companyId: '41502291234' })?.winnerKind).toBe('company');
    expect(winner({ countryCode: 'POL', companyId: '41502291234' })?.winnerKind).toBe('foreign');
  });
});
