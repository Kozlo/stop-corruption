import { describe, expect, it } from 'vitest';
import {
  pickNewest,
  readReports,
  scaleFigure,
  scaleOf,
  toCandidate,
  toDay,
  type ReportCandidate,
} from '@/utils/read-reports';
import { reportOf } from '@/test-support/import-fakes';

/** A record as the datastore answers it (2026-12-06), for a made-up company. */
const record = (overrides: Record<string, unknown> = {}) => ({
  regcode: 40000000001,
  id: 2000001,
  year_started_on: '2024-01-01T00:00:00',
  year_ended_on: '2024-12-31T00:00:00',
  employees: 12,
  rounded_to_nearest: 'ONES',
  currency: 'EUR',
  created_at: '2025-06-27T19:00:48.991000',
  net_turnover: 91068,
  net_income: -1234.5,
  equity: 138307,
  ...overrides,
});

describe('scaling', () => {
  it('is 1 for ones, 1,000 for thousands, and none for any other scale', () => {
    expect(scaleOf({ roundedToNearest: 'ONES' })).toBe(1);
    expect(scaleOf({ roundedToNearest: 'THOUSANDS' })).toBe(1000);
    expect(scaleOf({ roundedToNearest: 'MILLIONS' })).toBeNull();
    expect(scaleOf({ roundedToNearest: 'toString' })).toBeNull();
    expect(scaleOf({ roundedToNearest: null })).toBeNull();
  });

  it('multiplies to the cent and keeps a missing figure missing', () => {
    expect(scaleFigure({ value: 91068, scale: 1000 })).toBe(91_068_000);
    expect(scaleFigure({ value: 0.1, scale: 1000 })).toBe(100);
    expect(scaleFigure({ value: 12.345, scale: 1 })).toBe(12.35);
    expect(scaleFigure({ value: -5, scale: 1000 })).toBe(-5000);
    expect(scaleFigure({ value: 0, scale: 1000 })).toBe(0);
    expect(scaleFigure({ value: null, scale: 1000 })).toBeNull();
    expect(scaleFigure({ value: undefined, scale: 1 })).toBeNull();
  });
});

describe('a record', () => {
  it('becomes a report keyed by the day its period ended, in euros', () => {
    expect(toCandidate({ record: record() })).toEqual({
      created: '2025-06-27T19:00:48.991000',
      report: {
        companyId: '40000000001',
        periodEnd: '2024-12-31',
        periodStart: '2024-01-01',
        turnover: 91068,
        profit: -1234.5,
        equity: 138307,
        employees: 12,
        statementId: 2000001,
        filed: '2025-06-27',
      },
    });
  });

  it('in thousands is multiplied by 1,000, every figure', () => {
    const scaled = toCandidate({ record: record({ rounded_to_nearest: 'THOUSANDS' }) });
    expect(scaled?.report).toMatchObject({
      turnover: 91_068_000,
      profit: -1_234_500,
      equity: 138_307_000,
      employees: 12,
    });
  });

  it('keeps a year that is not the calendar year as it is', () => {
    const odd = toCandidate({
      record: record({
        year_started_on: '2023-08-01T00:00:00',
        year_ended_on: '2024-11-30T00:00:00',
      }),
    });
    expect(odd?.report).toMatchObject({ periodStart: '2023-08-01', periodEnd: '2024-11-30' });
  });

  it('with no income statement or balance sheet keeps the figures missing', () => {
    const bare = toCandidate({
      record: record({ net_turnover: null, net_income: null, equity: null, employees: null }),
    });
    expect(bare?.report).toMatchObject({
      turnover: null,
      profit: null,
      equity: null,
      employees: null,
    });
  });

  it('pads a register number given as a shorter number or as text to 11 digits', () => {
    expect(toCandidate({ record: record({ regcode: 1234567890 }) })?.report.companyId).toBe(
      '01234567890'
    );
    expect(toCandidate({ record: record({ regcode: '40000000002' }) })?.report.companyId).toBe(
      '40000000002'
    );
  });

  it.each([
    ['another currency', { currency: 'USD' }],
    ['no currency', { currency: null }],
    ['another scale', { rounded_to_nearest: 'MILLIONS' }],
    ['no scale', { rounded_to_nearest: null }],
    ['a number longer than 11 digits', { regcode: 400000000011 }],
    ['a number that is not one', { regcode: '4000000000x' }],
    ['no period end', { year_ended_on: null }],
    ['a period end that is not a day', { year_ended_on: 'soon' }],
    ['a period start that is not a day', { year_started_on: '' }],
    ['no statement id', { id: null }],
    ['a figure given as text', { net_turnover: '91068' }],
    ['a fractional head count', { employees: 2.5 }],
    ['a period end that is not a calendar day', { year_ended_on: '2021-02-30T00:00:00' }],
    ['a period end of zeros', { year_ended_on: '0000-00-00T00:00:00' }],
    ['a month 13', { year_ended_on: '2021-13-01T00:00:00' }],
    ['a period start that is not a calendar day', { year_started_on: '2021-04-31T00:00:00' }],
    [
      'a turnover that overflows once in thousands',
      { net_turnover: 1e11, rounded_to_nearest: 'THOUSANDS' },
    ],
    ['a profit of 1e14', { net_income: 1e14 }],
    ['an equity of minus 1e14', { equity: -1e14 }],
    ['more employees than a 32-bit integer', { employees: 2_147_483_648 }],
    ['negative employees', { employees: -1 }],
  ])('is left out with %s', (_, overrides) => {
    expect(toCandidate({ record: record(overrides) })).toBeNull();
  });

  it('keeps the largest figure the column holds, a leap day, and the most employees it holds', () => {
    const edge = toCandidate({
      record: record({
        net_turnover: 99_999_999_999_999,
        year_ended_on: '2024-02-29T00:00:00',
        employees: 2_147_483_647,
      }),
    });
    expect(edge?.report).toMatchObject({
      turnover: 99_999_999_999_999,
      periodEnd: '2024-02-29',
      employees: 2_147_483_647,
    });
  });

  it('is left out when it is not an object', () => {
    expect(toCandidate({ record: null })).toBeNull();
    expect(toCandidate({ record: 'x' })).toBeNull();
  });
});

describe('the pick among reports of one period', () => {
  const candidate = ({
    statementId,
    created,
    periodEnd = '2024-12-31',
    companyId = '40000000001',
  }: {
    statementId: number;
    created: string | null;
    periodEnd?: string;
    companyId?: string;
  }): ReportCandidate => ({
    report: reportOf({ statementId, periodEnd, companyId }),
    created,
  });

  it('takes the one entered last, whatever the order', () => {
    const older = candidate({ statementId: 9, created: '2025-05-01T10:00:00' });
    const newer = candidate({ statementId: 5, created: '2025-09-01T10:00:00' });
    expect(pickNewest({ candidates: [older, newer] }).map((r) => r.statementId)).toEqual([5]);
    expect(pickNewest({ candidates: [newer, older] }).map((r) => r.statementId)).toEqual([5]);
  });

  it('takes the highest id when both were entered at the same moment, or neither says when', () => {
    const same = '2025-05-01T10:00:00';
    expect(
      pickNewest({
        candidates: [
          candidate({ statementId: 3, created: same }),
          candidate({ statementId: 4, created: same }),
        ],
      }).map((r) => r.statementId)
    ).toEqual([4]);
    expect(
      pickNewest({
        candidates: [
          candidate({ statementId: 8, created: null }),
          candidate({ statementId: 2, created: null }),
        ],
      }).map((r) => r.statementId)
    ).toEqual([8]);
  });

  it('counts a report with a date over one without', () => {
    const dated = candidate({ statementId: 1, created: '2021-01-01T00:00:00' });
    const undated = candidate({ statementId: 2, created: null });
    expect(pickNewest({ candidates: [dated, undated] }).map((r) => r.statementId)).toEqual([1]);
  });

  it('keeps one report per company and period end', () => {
    const kept = pickNewest({
      candidates: [
        candidate({ statementId: 1, created: null }),
        candidate({ statementId: 2, created: null, periodEnd: '2023-12-31' }),
        candidate({ statementId: 3, created: null, companyId: '40000000002' }),
      ],
    });
    expect(kept.map((r) => r.statementId)).toEqual([1, 2, 3]);
  });
});

describe('readReports', () => {
  it('reads the records, picks one per period, and counts what it left out', () => {
    const { reports, leftOut } = readReports({
      records: [
        record({ id: 1, created_at: '2025-01-01T00:00:00' }),
        record({ id: 2, created_at: '2025-03-01T00:00:00', net_turnover: 5 }),
        record({ id: 3, currency: 'USD' }),
        { nonsense: true },
      ],
    });
    expect(reports.map((r) => [r.statementId, r.turnover])).toEqual([[2, 5]]);
    expect(leftOut).toBe(2);
  });

  it('reads no records as no reports', () => {
    expect(readReports({ records: [] })).toEqual({ reports: [], leftOut: 0 });
  });
});

describe('toDay', () => {
  it('takes the first ten characters when they are a day', () => {
    expect(toDay({ value: '2021-12-31T00:00:00' })).toBe('2021-12-31');
    expect(toDay({ value: '2021-12-31' })).toBe('2021-12-31');
    expect(toDay({ value: '31.12.2021' })).toBeNull();
    expect(toDay({ value: null })).toBeNull();
  });
});
