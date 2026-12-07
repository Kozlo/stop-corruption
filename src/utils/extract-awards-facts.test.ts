import { describe, expect, it } from 'vitest';
import { ALL_FACTS, ALL_FACTS_READ, noticeWith } from '@/test-support/notice-builder';
import { extractDay } from '@/utils/extract-awards';

// The ten side facts of the procedure and the contract (run 29): read when
// stated, null when not, and never the cause of a notice left out.

const NO_FACTS = {
  procedureType: null,
  legalBasis: null,
  directReason: null,
  nature: null,
  cpv: null,
  priceOnly: null,
  lotFramework: null,
  concluded: null,
  contractStart: null,
  contractEnd: null,
};

type Options = Parameters<typeof noticeWith>[0];

const PARTY = { name: 'X', companyId: '40000000001' };

const read = (options: Options) =>
  extractDay({ notices: [noticeWith(options)], day: '2025-02-04' });

/** The day's one row, failing the test when the notice gave none. */
const onlyRow = (options: Options) => {
  const day = read(options);
  expect(day).toMatchObject({ notices: 1, skipped: 0 });
  expect(day.awards.length).toBe(1);
  const [row] = day.awards;
  if (row === undefined) throw new Error('no row');
  return row;
};

describe('a notice that states all ten facts', () => {
  it('gives each, trimmed, with the days as yyyy-mm-dd', () => {
    expect(onlyRow({ party: PARTY, ...ALL_FACTS })).toMatchObject({ ...ALL_FACTS_READ, offers: 1 });
  });
});

describe('a notice that states none of them', () => {
  it('gives its row, with null in each', () => {
    expect(onlyRow({ party: PARTY })).toMatchObject({ ...NO_FACTS, price: 1000 });
  });

  const WRONG = [[], {}, 5, true, '', '   ', null];

  it.each(WRONG.map((value) => [JSON.stringify(value), value]))(
    'gives its row, with nulls, when every fact is %s',
    (_, value) => {
      const row = onlyRow({
        party: PARTY,
        notice: {
          procedureLegalBasis: value,
          cpvType: value,
          tenderingProcess: value,
          procurementProject: value,
        },
        lot: { criterion: value, tenderingProcess: value },
        contract: { conclusionDate: value, durationStartDate: value, durationEndDate: value },
      });
      expect(row).toMatchObject({ ...NO_FACTS, price: 1000 });
    }
  );

  it.each(WRONG.map((value) => [JSON.stringify(value), value]))(
    'reads the others when the fields inside the objects are %s',
    (_, value) => {
      const row = onlyRow({
        party: PARTY,
        notice: {
          tenderingProcess: { procedureType: value, directAwardJustificationCode: value },
          procurementProject: { mainNatureType: value },
        },
        lot: {
          tenderingProcess: {
            receivedSubmissionsStatistics: { receivedNumberOfOffers: 2 },
            frameworkAgreement: value,
          },
        },
      });
      expect(row).toMatchObject({ ...NO_FACTS, offers: 2 });
    }
  );

  it('reads a day that is not dd/mm/yyyy, does not exist or is out of range as none', () => {
    for (const text of ['2025-02-05', '31/02/2025', '01/01/1999', '5/2/2025']) {
      const row = onlyRow({ party: PARTY, contract: { durationEndDate: text } });
      expect(row.contractEnd).toBeNull();
    }
  });
});

describe('whether price was the only criterion', () => {
  const priceOnly = (criterion: unknown) => onlyRow({ party: PARTY, lot: { criterion } }).priceOnly;

  it('is true when any entry says so', () => {
    expect(priceOnly([{ winnerCriterionOnlyPrice: true }])).toBe(true);
    expect(
      priceOnly([{ winnerCriterionOnlyPrice: false }, { winnerCriterionOnlyPrice: true }])
    ).toBe(true);
  });

  it('is true when every entry is a price criterion, though the flag is false', () => {
    const price = { winnerCriterionType: 'price', winnerCriterionOnlyPrice: false };
    expect(priceOnly([price])).toBe(true);
    expect(priceOnly([price, price])).toBe(true);
  });

  it('is false when the list has entries, none says so and not all are price criteria', () => {
    expect(priceOnly([{ winnerCriterionOnlyPrice: false }])).toBe(false);
    expect(priceOnly([{ winnerCriterionType: 'quality' }])).toBe(false);
    expect(priceOnly([{ winnerCriterionType: 'price' }, { winnerCriterionType: 'quality' }])).toBe(
      false
    );
    expect(priceOnly([{ winnerCriterionType: 'price' }, {}])).toBe(false);
    expect(priceOnly([{ winnerCriterionOnlyPrice: 'true' }, 7])).toBe(false);
  });

  it('is null when the list is empty or not a list', () => {
    expect(priceOnly([])).toBeNull();
    expect(priceOnly({})).toBeNull();
    expect(priceOnly({ winnerCriterionOnlyPrice: true })).toBeNull();
    expect(priceOnly(undefined)).toBeNull();
  });
});
