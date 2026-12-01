import { describe, expect, it } from 'vitest';
import { readDayFile } from '@/test-support/iub-fixtures';
import { extractDay, replacedIds } from '@/utils/extract-awards';

// 05-05-2025 holds v1 and its correction v2; 10-01-2026 holds v3, which corrects v2.
const V1 = '00000000-0000-4000-8000-000000000031';
const V2 = '00000000-0000-4000-8000-000000000029';
const V3 = '00000000-0000-4000-8000-000000000036';

const day = ({ name, iso }: { name: string; iso: string }) =>
  extractDay({ notices: readDayFile({ name }), day: iso });

/** A one-notice day file with one contract and one winner party, shaped as the feed writes it. */
const noticeWith = ({
  party,
  noticeType = 'pil-award',
  winner = {},
  contract = {},
}: {
  party: Record<string, unknown>;
  noticeType?: string;
  winner?: Record<string, unknown>;
  contract?: Record<string, unknown>;
}) => ({
  identifier: '11111111-1111-4111-8111-111111111111',
  procurementProcedureIdentifier: '22222222-2222-4222-8222-222222222222',
  noticeType,
  formType: 'result',
  clonedFrom: null,
  organizationData: { name: 'Rīgas dome', identifier: '90011524360' },
  lots: [
    {
      id: 1,
      result: { decisionDate: '03/02/2025' },
      contracts: [
        {
          id: 2,
          status: 'active',
          url: 'https://www.eis.gov.lv/EKEIS/Supplier/Procurement/1',
          winners: [
            {
              id: 3,
              tenderValue: 1000,
              winnerBusinessParties: [{ countryCode: 'LVA', ...party }],
              ...winner,
            },
          ],
          ...contract,
        },
      ],
    },
  ],
});

const rowOf = (options: Parameters<typeof noticeWith>[0]) =>
  extractDay({ notices: [noticeWith(options)], day: '2025-02-04' }).awards[0];

const partyRow = (party: Record<string, unknown>) => rowOf({ party });

describe('the correction pair', () => {
  const first = day({ name: '05-05-2025', iso: '2025-05-05' });
  const second = day({ name: '10-01-2026', iso: '2026-01-10' });

  it('reads both notices of the first day and the one replacement it states', () => {
    expect(first.notices).toBe(2);
    expect(first.awards.map((row) => row.noticeId).sort()).toEqual([V1, V2].sort());
    expect(first.replacements).toEqual([{ oldNoticeId: V1, newNoticeId: V2 }]);
  });

  it('states every id of the chain, with the notice that replaces them', () => {
    const ofV3 = second.replacements.filter((link) => link.newNoticeId === V3);
    expect(ofV3).toEqual([
      { oldNoticeId: V2, newNoticeId: V3 },
      { oldNoticeId: V1, newNoticeId: V3 },
    ]);
  });

  it('keeps every row current: it is the import that marks the old ones', () => {
    expect(first.awards.every((row) => row.current)).toBe(true);
    expect(second.awards.some((row) => row.noticeId === V3)).toBe(true);
  });
});

describe('replacedIds', () => {
  it('walks a nested chain', () => {
    const chain = {
      identifier: 'a',
      clonedFrom: { identifier: 'b', clonedFrom: { identifier: 'c' } },
    };
    expect(replacedIds({ clonedFrom: chain })).toEqual(['a', 'b', 'c']);
  });

  it('is empty with no chain', () => {
    expect(replacedIds({ clonedFrom: null })).toEqual([]);
    expect(replacedIds({ clonedFrom: undefined })).toEqual([]);
  });

  it('stops in a loop of bad data', () => {
    const loop: { identifier: string; clonedFrom?: unknown } = { identifier: 'a' };
    loop.clonedFrom = loop;
    expect(replacedIds({ clonedFrom: loop }).length).toBe(100);
  });
});

describe('a consortium and many winners (25-12-2023)', () => {
  const result = day({ name: '25-12-2023', iso: '2023-12-25' });

  it('takes the award types and leaves the design-contest result out', () => {
    expect(result.notices).toBe(6);
    expect(new Set(result.awards.map((row) => row.noticeType))).toEqual(
      new Set(['pil-award', 'adjil-award'])
    );
  });

  it('writes one row per party, with the party index in the id', () => {
    const ids = result.awards.map((row) => row.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => id.endsWith(':1')).length).toBe(1);
    const second = result.awards.find((row) => row.id.endsWith(':1'));
    const first = result.awards.find((row) => row.id === second?.id.replace(/:1$/, ':0'));
    expect([first?.winnerCompanyId, second?.winnerCompanyId]).toEqual([
      '49990000748',
      '49990010750',
    ]);
    expect(first?.price).toBe(second?.price);
  });

  it('keeps a completed contract and marks none cancelled', () => {
    expect(result.awards.some((row) => row.price === 71950)).toBe(true);
    expect(result.awards.some((row) => row.cancelled)).toBe(false);
  });

  it('marks a winner with no price under a framework value as a framework', () => {
    const frameworks = result.awards.filter((row) => row.framework);
    expect(frameworks.length).toBeGreaterThan(0);
    expect(frameworks.every((row) => row.price === null)).toBe(true);
  });

  it('gives a company winner its registration id for the register', () => {
    expect(result.companyIds).toContain('49990000663');
    expect(result.companyIds).not.toContain('00000068');
  });
});

describe('empty contracts and a framework (28-12-2025)', () => {
  const result = day({ name: '28-12-2025', iso: '2025-12-28' });

  it('reads a lot whose contracts is an empty object as no rows, and the notice still counts', () => {
    expect(result.notices).toBe(3);
    expect(result.awards.length).toBe(6);
  });

  it('writes the one award with its dates, buyer and link', () => {
    expect(result.awards[0]).toMatchObject({
      noticeType: 'pil-concluded-contract',
      day: '2025-12-28',
      decided: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/),
      buyerKind: 'public',
      eisUrl: 'https://www.eis.gov.lv/EKEIS/Supplier/Procurement/9000080',
      winnerKind: 'company',
      winnerCompanyId: '49990000907',
      price: 26730,
      framework: false,
    });
  });
});

describe('a foreign winner and a project notice (05-04-2026)', () => {
  const result = day({ name: '05-04-2026', iso: '2026-04-05' });

  it('stores a foreign company with its own id, for display, and does not send it to the register', () => {
    const foreign = result.awards.find((row) => row.winnerCompanyId === 'DE340000002');
    expect(foreign).toMatchObject({
      winnerKind: 'foreign',
      buyerKind: 'project',
      noticeType: 'mk-result',
      price: 7735.65,
    });
    expect(result.companyIds).not.toContain('DE340000002');
  });

  it('keeps an accent-blind search text beside the names as published', () => {
    const row = result.awards[0];
    expect(row?.authoritySearch).toBe(
      row?.authorityName.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
    );
  });
});

describe('a private person (31-03-2024)', () => {
  const result = day({ name: '31-03-2024', iso: '2024-03-31' });
  const people = result.awards.filter((row) => row.winnerKind === 'person');

  it('stores every person with no name, no id and no search text (N4)', () => {
    expect(people.length).toBe(8);
    for (const row of people) {
      expect(row.winnerName).toBeNull();
      expect(row.winnerSearch).toBeNull();
      expect(row.winnerCompanyId).toBeNull();
    }
  });

  it('keeps the person row, with its price and buyer', () => {
    expect(people.every((row) => row.price === 1103 && row.authorityName !== '')).toBe(true);
  });

  it('never asks the register about a person', () => {
    expect(result.companyIds.every((id) => /^\d{11}$/.test(id))).toBe(true);
    expect(result.companyIds.length).toBe(new Set(result.companyIds).size);
  });
});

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

describe('the other fields', () => {
  it('reads a cancelled contract as cancelled and keeps the row', () => {
    expect(
      rowOf({ party: { name: 'X', companyId: '40003009497' }, contract: { status: 'canceled' } })
    ).toMatchObject({ cancelled: true, current: true });
  });

  it('reads a zero price as unknown and a framework only when a framework value is there', () => {
    const zero = { winner: { tenderValue: 0 } };
    expect(rowOf({ party: { name: 'X' }, ...zero })).toMatchObject({
      price: null,
      framework: false,
    });
    const priced = { contract: { frameworkMaximumValue: 500000 } };
    expect(rowOf({ party: { name: 'X' }, ...priced })).toMatchObject({
      price: 1000,
      framework: false,
    });
    const ceiling = { winner: { tenderValue: null }, contract: { frameworkMaximumValue: 500000 } };
    expect(rowOf({ party: { name: 'X' }, ...ceiling })).toMatchObject({
      price: null,
      framework: true,
    });
  });

  it('puts mk notices as project, sps as service, the others as public', () => {
    expect(rowOf({ party: { name: 'X' }, noticeType: 'mk-result' })?.buyerKind).toBe('project');
    expect(rowOf({ party: { name: 'X' }, noticeType: 'sps-award' })?.buyerKind).toBe('service');
    expect(rowOf({ party: { name: 'X' }, noticeType: 'pil-exante' })?.buyerKind).toBe('public');
  });

  it('turns dd/mm/yyyy into a date, and a day that does not exist into none', () => {
    expect(partyRow({ name: 'X' })?.decided).toBe('2025-02-03');
    const lot = noticeWith({ party: { name: 'X' } });
    const broken = { ...lot, lots: [{ ...lot.lots[0], result: { decisionDate: '31/02/2025' } }] };
    expect(extractDay({ notices: [broken], day: '2025-02-04' }).awards[0]?.decided).toBeNull();
  });

  it('leaves out notices that are not awards, design results included', () => {
    const notices = [
      noticeWith({ party: { name: 'X' }, noticeType: 'pil-design-result' }),
      { identifier: 'x', noticeType: 'contract-execution', formType: 'execution' },
    ];
    expect(extractDay({ notices, day: '2025-02-04' })).toMatchObject({ notices: 0, awards: [] });
  });

  it('refuses an award notice that is not shaped as documented, naming its place', () => {
    const notices = [{ noticeType: 'pil-award', identifier: 5 }];
    expect(() => extractDay({ notices, day: '2025-02-04' })).toThrow(/Notice 0 of 2025-02-04/);
  });
});
