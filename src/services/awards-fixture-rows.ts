import 'server-only';
import { REPORT_MAX_AGE_MONTHS } from '@/constants/awards';
import type { AwardRow, BuyerKind } from '@/types/award';

/**
 * Made-up rows for the browser checks, which run with no database. Nothing
 * here is real data. The first rows are the cases the page has to show (a
 * young winner, a person, a foreign company, a framework agreement, a company
 * registered after the decision); the rest fill three pages.
 */

const DAY = 86_400_000;

const daysBetween = ({ from, to }: { from: string; to: string }): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

interface Report {
  start: string;
  end: string;
  turnover: number;
  employees: number | null;
}

/** The same rule as `COMPARABLE` in `awards.ts`, written for one row. */
const isComparable = ({
  price,
  parties,
  framework,
  report,
  decided,
}: {
  price: number | null;
  parties: number;
  framework: boolean;
  report: Report | undefined;
  decided: string;
}): boolean => {
  if (price === null || parties !== 1 || framework || report === undefined) return false;
  if (report.turnover < 0) return false;
  const limit = new Date(`${decided}T00:00:00Z`);
  limit.setUTCMonth(limit.getUTCMonth() - REPORT_MAX_AGE_MONTHS);
  return report.end >= limit.toISOString().slice(0, 10);
};

interface Fields {
  n: number;
  winnerName: string | null;
  winnerCompanyId: string | null;
  winnerKind?: AwardRow['winnerKind'];
  registered: string | null;
  authorityName: string | null;
  buyerKind?: BuyerKind;
  price: number | null;
  framework?: boolean;
  offers: number | null;
  decided: string;
  eis?: boolean;
  parties?: number;
  report?: Report;
}

const NO_REPORT = {
  reportPeriodStart: null,
  reportPeriodEnd: null,
  turnover: null,
  employees: null,
};

/** The part of a row that comes from the winner's report, and the rule that says whether it can be compared. */
const reportFields = (
  fields: Fields
): Pick<
  AwardRow,
  'parties' | 'reportPeriodStart' | 'reportPeriodEnd' | 'turnover' | 'employees' | 'comparable'
> => {
  const { report } = fields;
  const shown =
    report === undefined
      ? NO_REPORT
      : {
          reportPeriodStart: report.start,
          reportPeriodEnd: report.end,
          turnover: report.turnover,
          employees: report.employees,
        };
  const parties = fields.parties ?? 1;
  const { price, decided } = fields;
  const framework = fields.framework ?? false;
  return {
    ...shown,
    parties,
    comparable: isComparable({ price, parties, framework, report, decided }),
  };
};

const row = (fields: Fields): AwardRow => ({
  id: `fixture:${fields.n}`,
  winnerName: fields.winnerName,
  winnerCompanyId: fields.winnerCompanyId,
  winnerKind: fields.winnerKind ?? 'company',
  registered: fields.registered,
  ageDays:
    fields.registered === null
      ? null
      : daysBetween({ from: fields.registered, to: fields.decided }),
  authorityName: fields.authorityName,
  authorityId:
    fields.authorityName === null ? null : `4000${String(1000000 + fields.n * 37).slice(-7)}`,
  buyerKind: fields.buyerKind ?? 'public',
  price: fields.price,
  framework: fields.framework ?? false,
  offers: fields.offers,
  decided: fields.decided,
  eisUrl: fields.eis === false ? null : `https://example.test/eis/${fields.n}`,
  ...reportFields(fields),
});

const YEAR_2025 = { start: '2025-01-01', end: '2025-12-31' };

const SPECIAL: AwardRow[] = [
  row({
    n: 1,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "ROYAL BŪVE"',
    winnerCompanyId: '44103077246',
    registered: '2012-06-20',
    authorityName: 'Sabiedrība ar ierobežotu atbildību "SALMON A&P"',
    price: 2370052,
    report: { ...YEAR_2025, turnover: 1185026, employees: 140 },
    offers: null,
    decided: '2026-11-30',
    eis: false,
  }),
  row({
    n: 2,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "JAUNAIS SPĒLMANIS"',
    winnerCompanyId: '40203999111',
    registered: '2026-04-02',
    authorityName:
      'Valsts sabiedrība ar ierobežotu atbildību "Latvijas Nacionālais simfoniskais orķestris"',
    price: 41999,
    report: { start: '2025-04-02', end: '2025-08-31', turnover: 0, employees: 0 },
    offers: 1,
    decided: '2026-11-26',
  }),
  row({
    n: 3,
    // A real person row has no name; this one has, to prove the page never shows it.
    winnerName: 'Jānis Neparādāmais',
    winnerCompanyId: null,
    winnerKind: 'person',
    registered: null,
    authorityName: 'Liksnas pagasta zemnieku saimniecība "Vaivari"',
    price: 8200,
    offers: 2,
    decided: '2026-11-25',
  }),
  row({
    n: 4,
    winnerName: 'Baltic Road OÜ',
    winnerCompanyId: null,
    winnerKind: 'foreign',
    registered: null,
    authorityName: 'Rīgas dome',
    price: 1250000,
    offers: 3,
    decided: '2026-11-24',
  }),
  row({
    n: 5,
    winnerName: 'Akciju sabiedrība "Ietvara piegāde"',
    winnerCompanyId: '40003111222',
    registered: '2001-03-15',
    authorityName: 'Veselības ministrija',
    price: null,
    framework: true,
    report: { ...YEAR_2025, turnover: 9400000, employees: 310 },
    offers: 4,
    decided: '2026-11-23',
  }),
  row({
    n: 6,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "PĒC LĒMUMA"',
    winnerCompanyId: '40203555666',
    registered: '2026-12-15',
    authorityName: 'Ogres novada pašvaldība',
    price: 15500,
    offers: 2,
    decided: '2026-11-20',
  }),
  row({
    n: 7,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "PROJEKTU BŪVNIEKS"',
    winnerCompanyId: '40103222333',
    registered: '2019-09-09',
    authorityName: 'Sabiedrība ar ierobežotu atbildību "Ceļu fonds"',
    buyerKind: 'project',
    price: 640000,
    report: { ...YEAR_2025, turnover: 5200000, employees: 48 },
    offers: 5,
    decided: '2026-11-19',
  }),
  row({
    n: 8,
    winnerName: 'Pilnsabiedrība "Komunālie un partneri"',
    winnerCompanyId: '40103444555',
    registered: '2010-01-04',
    authorityName: 'Akciju sabiedrība "Rīgas ūdens"',
    buyerKind: 'service',
    price: 98000,
    parties: 2,
    report: { ...YEAR_2025, turnover: 41000, employees: 3 },
    offers: 1,
    decided: '2026-11-18',
  }),
];

const PERSON_BUYER = row({
  n: 9,
  winnerName: 'Sabiedrība ar ierobežotu atbildību "PRIVĀTPERSONAS PIEGĀDE"',
  winnerCompanyId: '40103888999',
  registered: '2015-05-05',
  authorityName: null,
  price: 3100,
  report: { start: '2022-01-01', end: '2022-12-31', turnover: 2800, employees: 1 },
  offers: 1,
  decided: '2026-11-17',
});

const WINNERS = ['Lielie ceļi', 'Zaļā mala', 'Tīrā pilsēta', 'Dzintara serviss', 'Vēja enerģija'];
const BUYERS = [
  'Jelgavas pilsētas pašvaldība',
  'Liepājas slimnīca',
  'Valmieras dome',
  'Ceļu satiksmes drošības direkcija',
  'Daugavpils universitāte',
];

// How large the turnover is against the price: some rows are far above it, some far below.
const TURNOVER_PER_PRICE = [0.5, 0.8, 1, 1.5, 3];

const generated = (index: number): AwardRow => {
  const n = 10 + index;
  const month = 1 + (index % 11);
  const price = 5000 + ((index * 7919) % 90) * 4000;
  const registered = `20${10 + (index % 14)}-${String(month).padStart(2, '0')}-1${index % 9}`;
  return row({
    n,
    winnerName: `Sabiedrība ar ierobežotu atbildību "${WINNERS[index % 5]} ${n}"`,
    winnerCompanyId: `4010${String(1000000 + n * 91).slice(-7)}`,
    registered,
    authorityName: `${BUYERS[index % 5]}`,
    price,
    report:
      index % 4 === 3
        ? undefined
        : {
            ...YEAR_2025,
            turnover: Math.round(price * (TURNOVER_PER_PRICE[index % 5] ?? 1)),
            employees: index % 6 === 0 ? null : 3 + index * 2,
          },
    offers: index % 7 === 0 ? null : 1 + (index % 6),
    decided: `2026-${String(1 + (index % 10)).padStart(2, '0')}-${String(1 + (index % 27)).padStart(2, '0')}`,
  });
};

export const FIXTURE_ROWS: AwardRow[] = [
  ...SPECIAL,
  PERSON_BUYER,
  ...Array.from({ length: 53 }, (_, index) => generated(index)),
];
