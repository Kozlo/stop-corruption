import { describe, expect, it } from 'vitest';
import { noticeWith, partyRow } from '@/test-support/notice-builder';
import { extractDay } from '@/utils/extract-awards';

describe('N4: who counts as a person', () => {
  it('a party the feed marks as a natural person is a person, with a name given', () => {
    expect(partyRow({ isNaturalPerson: true, name: 'Jānis Bērziņš', companyId: '' })).toMatchObject(
      {
        winnerKind: 'person',
        winnerName: null,
        winnerCompanyId: null,
        winnerSearch: null,
      }
    );
  });

  it('a natural person abroad is a person too', () => {
    expect(
      partyRow({ isNaturalPerson: true, countryCode: 'DEU', name: 'Hans Meier', companyId: 'X1' })
    ).toMatchObject({ winnerKind: 'person', winnerName: null, winnerCompanyId: null });
  });

  it('an 11-digit id starting 32 (a new personal code) is a person, whatever the flag says', () => {
    expect(
      partyRow({ isNaturalPerson: false, name: 'Anna Ozola', companyId: '32123456789' })
    ).toMatchObject({
      winnerKind: 'person',
      winnerName: null,
      winnerSearch: null,
      winnerCompanyId: null,
    });
  });

  it('an 11-digit id starting 01 (an old personal code) is a person', () => {
    expect(partyRow({ name: 'Pēteris Kalniņš', companyId: '01019012345' })).toMatchObject({
      winnerKind: 'person',
      winnerName: null,
      winnerCompanyId: null,
    });
  });

  it('an id starting 40 is a company, stored with its name and id', () => {
    expect(partyRow({ name: 'SIA "Būve"', companyId: '40003009497' })).toMatchObject({
      winnerKind: 'company',
      winnerName: 'SIA "Būve"',
      winnerSearch: 'sia "buve"',
      winnerCompanyId: '40003009497',
    });
  });

  it('an id starting 39 is still a person and one starting 40 is the first company', () => {
    expect(partyRow({ name: 'X', companyId: '39999999999' })?.winnerKind).toBe('person');
    expect(partyRow({ name: 'X', companyId: '40000000000' })?.winnerKind).toBe('company');
  });

  it('keeps a person out of the register ids', () => {
    const notices = [
      noticeWith({ party: { name: 'A', companyId: '32123456789' } }),
      noticeWith({ party: { name: 'B', isNaturalPerson: true, companyId: '40003009497' } }),
    ];
    expect(extractDay({ notices, day: '2025-02-04' }).companyIds).toEqual([]);
  });
});

describe('N4: a buyer who is a private person', () => {
  const asBuyer = (organizationData: Record<string, unknown>) =>
    extractDay({
      notices: [
        { ...noticeWith({ party: { name: 'SIA X', companyId: '40003009497' } }), organizationData },
      ],
      day: '2025-02-04',
    }).awards[0];

  it('is stored with no name, no code and no search text when the feed says natural', () => {
    expect(
      asBuyer({ name: 'Testa Paraudziņa', identifier: '32000000019', personType: 'natural' })
    ).toMatchObject({ authorityName: null, authorityId: null, authoritySearch: null });
  });

  it('is stored so when the id is a personal code, whatever the type says', () => {
    expect(asBuyer({ name: 'Elvis B', identifier: '32118510116', personType: null })).toMatchObject(
      {
        authorityName: null,
        authorityId: null,
        authoritySearch: null,
      }
    );
  });

  it('keeps a company buyer as it is', () => {
    expect(
      asBuyer({ name: 'SIA "Būve"', identifier: '40003009497', personType: 'legal' })
    ).toMatchObject({
      authorityName: 'SIA "Būve"',
      authorityId: '40003009497',
      authoritySearch: 'sia "buve"',
    });
  });
});
