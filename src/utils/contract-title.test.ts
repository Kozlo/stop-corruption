import { describe, expect, it } from 'vitest';
import { noticeWith, rowOf } from '@/test-support/notice-builder';
import { extractDay } from '@/utils/extract-awards';

const company = { name: 'SIA "Paraugs"', companyId: '40000000001' };
const person = { isNaturalPerson: true, name: 'Jānis Paraugs', companyId: '' };

const named = { lot: { name: 'Ābolu piegāde' }, notice: { name: 'Augļu piegāde skolām' } };

const titled = (title: unknown) => rowOf({ party: company, contract: { title }, ...named })?.title;

/** Two lots of one contract each, the second won by a person. */
const twoLots = ({ first, second }: { first: string; second: string }) => {
  const [one] = noticeWith({ party: company, contract: { title: first } }).lots;
  const [two] = noticeWith({ party: person, contract: { title: second } }).lots;
  const notice = noticeWith({
    party: company,
    notice: {
      name: 'Augļu piegāde skolām',
      lots: [
        { ...one, id: 1 },
        { ...two, id: 2, name: 'Bumbieru piegāde' },
      ],
    },
  });
  return extractDay({ notices: [notice], day: '2025-02-04' }).awards.map((row) => row.title);
};

describe('what a contract is for', () => {
  it('is its own title, with its spaces made one, and the same text as it is searched', () => {
    const row = rowOf({ party: company, contract: { title: ' Ābolu  un\nbumbieru piegāde ' } });
    expect(row).toMatchObject({
      title: 'Ābolu un bumbieru piegāde',
      titleSearch: 'abolu un bumbieru piegade',
    });
  });

  it.each([
    'Līgums',
    'IEPIRKUMA LĪGUMS Nr. ABC 2025/42/DEF/4',
    'Iepirkuma līgums 14. daļā',
    'Vispārīgā vienošanās',
    'Preču piegādes līgums',
    'Publiskā iepirkuma līgums par pakalpojumu sniegšanu',
    'Pasūtījuma līgums numurs 5',
    'IT pakalpojumi',
    'Līgums par 2. daļu',
    'Līgums par III daļu',
    'Līgums ar ABC',
    'Līgums Nr. 5, 2025. gada 3. februāris',
    'ABC-24-5236-li',
    'PRG2025_106_1e_kopsana_Paraugs',
    'NAV',
    '-',
    '',
    null,
    undefined,
    7,
  ])('is the lot’s name where the title says nothing: %s', (title) => {
    expect(titled(title)).toBe('Ābolu piegāde');
  });

  it.each([
    'Ābolu iegāde',
    'Olu piegāde',
    'Līgums par siena piegādi',
    'TILTA BŪVE',
    '1.daļa – Santehnika',
    '1.daļa-Santehnika',
  ])('is a title that says something, however short: %s', (title) => {
    expect(titled(title)).toBe(title);
  });

  it('is null where the lot’s name says nothing either: the procurement’s is not used', () => {
    const texts = { contract: { title: 'Līgums' }, lot: { name: '1. daļa' } };
    expect(rowOf({ party: company, ...texts, notice: named.notice })).toMatchObject({
      title: null,
      titleSearch: null,
    });
  });
});

describe('a contract whose texts all say little', () => {
  it.each(['IT pakalpojumi', 'Būvdarbi', 'Preces'])(
    'has the first that names a kind: %s',
    (name) => {
      const texts = { contract: { title: 'Līgums par 2. daļu' }, lot: { name } };
      expect(rowOf({ party: company, ...texts })?.title).toBe(name);
    }
  );
});

describe('a character that Postgres does not store', () => {
  it('is not in the title', () => {
    expect(titled('Ābolu\u0000 piegāde\u0007')).toBe('Ābolu piegāde');
  });
});

describe('N4: a title names no private person', () => {
  const contract = { title: 'Līgums ar Jāni Paraugu par ābolu piegādi' };

  it('is not kept where a person won, nor for the company that won with them', () => {
    expect(rowOf({ party: person, contract, ...named })).toMatchObject({
      winnerKind: 'person',
      title: null,
      titleSearch: null,
    });
    const winner = { winnerBusinessParties: [company, person] };
    const notice = noticeWith({ party: company, contract, winner, ...named });
    const { awards } = extractDay({ notices: [notice], day: '2025-02-04' });
    expect(awards.map((row) => row.title)).toEqual([null, null]);
  });

  it('is not kept where a person bought', () => {
    const buyer = { name: 'Jānis Paraugs', identifier: null, personType: 'natural' };
    const row = rowOf({ party: company, contract, notice: { organizationData: buyer } });
    expect(row).toMatchObject({ authorityName: null, title: null, titleSearch: null });
  });

  it('is not the title a person’s contract has too, nor the name of a lot a person won', () => {
    expect(
      twoLots({ first: 'Jāņa Parauga nodarbības', second: 'JĀŅA PARAUGA  nodarbības' })
    ).toEqual([null, null]);
    // Another number and other signs do not make it another text.
    expect(twoLots({ first: 'Nodarbības, 1. grupa', second: 'Nodarbības 2. grupa.' })).toEqual([
      null,
      null,
    ]);
    expect(twoLots({ first: 'Bumbieru piegāde', second: 'Līgums' })).toEqual([null, null]);
    expect(twoLots({ first: 'Augļu piegāde skolām', second: 'Līgums' })).toEqual([null, null]);
    expect(twoLots({ first: 'Ābolu iegāde', second: 'Bumbieri' })).toEqual(['Ābolu iegāde', null]);
  });

  it('is no text with the name of a person who won another lot, whatever its ending', () => {
    for (const first of ['Paraugam Jānim piegādātie āboli', 'Jāņa darbnīcas āboli']) {
      expect(twoLots({ first, second: 'Līgums' })).toEqual([null, null]);
    }
  });

  it('is not a text of the procurement whose other notice of the day has a person', () => {
    const name = 'Augļu piegāde skolām';
    const texts = { contract: { title: name }, notice: { name } };
    const first = noticeWith({ party: company, ...texts });
    const second = {
      ...noticeWith({ party: person, ...texts }),
      identifier: '33333333-3333-4333-8333-333333333333',
    };
    const titles = (notices: unknown[]) =>
      extractDay({ notices, day: '2025-02-04' }).awards.map((row) => row.title);
    expect(titles([first])).toEqual(['Augļu piegāde skolām']);
    expect(titles([first, second])).toEqual([null, null]);
  });

  it('is not a text with a personal code in it', () => {
    expect(titled('Ābolu piegāde, p.k. 010190-12345')).toBe('Ābolu piegāde');
  });
});
