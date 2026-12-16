import 'server-only';
import { row, YEAR_2025 } from '@/services/awards-fixture-row';
import { SPLIT_PARTS } from '@/services/awards-fixture-split';
import type { AwardRow, PanelReport } from '@/types/award';

/**
 * Made-up rows for the browser checks, which run with no database. Nothing
 * here is real data. The first rows are the cases the page has to show (a
 * young winner, a person, a foreign company, a framework agreement, a company
 * registered after the decision); the generated ones fill three pages; the
 * next seven are the cases of the kind of procedure and the contract's term, and the last two
 * are the small purchases that add up.
 */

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
    // A small procurement at its limit: the mark "at the limit".
    legalBasis: 'law-9',
    report: { start: '2026-04-02', end: '2026-08-31', turnover: 0, employees: 0 },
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

// A few generated rows go to one company, so that a winner has several contracts to show.
const REPEAT_WINNER = {
  name: 'Sabiedrība ar ierobežotu atbildību "VAIRĀKU LĪGUMU BŪVE"',
  companyId: '40103999001',
  registered: '2011-04-12',
};
const REPEAT_WINNER_INDEXES = [4, 17, 30];

// Three generated rows (all in January, all for "Jelgavas pilsētas pašvaldība") go to one
// company with one tender each: the filter "repeated single tenders" finds exactly these.
const SINGLE_TENDER_WINNER = {
  name: 'Sabiedrība ar ierobežotu atbildību "VIENĪGAIS PIEDĀVĀTĀJS"',
  companyId: '40103999002',
  registered: '2013-02-11',
};
const SINGLE_TENDER_INDEXES = [10, 20, 40];

/** The winner of a generated row, and its one tender where the row is one of the three above. */
const winnerOf = ({ index, n }: { index: number; n: number }) => {
  if (SINGLE_TENDER_INDEXES.includes(index))
    return {
      winnerName: SINGLE_TENDER_WINNER.name,
      winnerCompanyId: SINGLE_TENDER_WINNER.companyId,
      registered: SINGLE_TENDER_WINNER.registered,
      offers: 1,
    };
  if (REPEAT_WINNER_INDEXES.includes(index))
    return {
      winnerName: REPEAT_WINNER.name,
      winnerCompanyId: REPEAT_WINNER.companyId,
      registered: REPEAT_WINNER.registered,
    };
  const month = 1 + (index % 11);
  return {
    winnerName: `Sabiedrība ar ierobežotu atbildību "${WINNERS[index % 5]} ${n}"`,
    winnerCompanyId: `4010${String(1000000 + n * 91).slice(-7)}`,
    registered: `20${10 + (index % 14)}-${String(month).padStart(2, '0')}-1${index % 9}`,
  };
};

const generated = (index: number): AwardRow => {
  const n = 10 + index;
  const repeated = REPEAT_WINNER_INDEXES.includes(index);
  const price = 5000 + ((index * 7919) % 90) * 4000;
  return row({
    n,
    offers: index % 7 === 0 ? null : 1 + (index % 6),
    ...winnerOf({ index, n }),
    authorityName: `${BUYERS[index % 5]}`,
    price,
    report: repeated
      ? { ...YEAR_2025, turnover: 1185026, employees: 140 }
      : index % 4 === 3
        ? undefined
        : {
            ...YEAR_2025,
            turnover: Math.round(price * (TURNOVER_PER_PRICE[index % 5] ?? 1)),
            employees: index % 6 === 0 ? null : 3 + index * 2,
          },
    decided: `2026-${String(1 + (index % 10)).padStart(2, '0')}-${String(1 + (index % 27)).padStart(2, '0')}`,
  });
};

/*
 * The kind of procedure, the mark "one tender in a competition" and the
 * contract's term. All decided in June 2026, so they open page 2 of the
 * plain list and leave page 1 as it was; one buyer, "Parauga novada
 * pašvaldība", has the first five, so its panel counts one competition with
 * one tender out of two (`?authorityId=` that buyer's number).
 */
const SAMPLE_BUYER = 'Parauga novada pašvaldība';
const SAMPLE_REPORT = { ...YEAR_2025, employees: 12 };

const PROCEDURE_AND_TERM: AwardRow[] = [
  // A competition with one tender: the mark.
  row({
    n: 63,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "KONKURSA PIEGĀDE"',
    winnerCompanyId: '40103700063',
    registered: '2014-02-03',
    authorityName: SAMPLE_BUYER,
    price: 48000,
    report: { ...SAMPLE_REPORT, turnover: 400000 },
    offers: 1,
    decided: '2026-06-30',
  }),
  // A direct award (negotiated without a call) with one tender: not marked.
  row({
    n: 64,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "TIEŠĀ PASŪTĪJUMA SERVISS"',
    winnerCompanyId: '40103700064',
    registered: '2009-10-12',
    authorityName: SAMPLE_BUYER,
    price: 36000,
    report: { ...SAMPLE_REPORT, turnover: 900000 },
    procedureType: 'neg-wo-call',
    offers: 1,
    decided: '2026-06-29',
  }),
  // A project-funded buyer's notice (`mk-result`) states no procedure type: unstated.
  row({
    n: 65,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "PROJEKTA PIEGĀDE"',
    winnerCompanyId: '40103700065',
    registered: '2017-05-22',
    authorityName: SAMPLE_BUYER,
    buyerKind: 'project',
    price: 12500,
    offers: 1,
    decided: '2026-06-28',
  }),
  // A lot that is a framework agreement, with one tender: not marked (FIXTURE_LOT_FRAMEWORKS).
  row({
    n: 66,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "IETVARA DAĻA"',
    winnerCompanyId: '40103700066',
    registered: '2012-08-14',
    authorityName: SAMPLE_BUYER,
    price: 75000,
    report: { ...SAMPLE_REPORT, turnover: 700000 },
    offers: 1,
    decided: '2026-06-27',
  }),
  // Five years: the whole price is 2.25 times the turnover, one year's part 0.45 of it.
  row({
    n: 67,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "PIECGADU APKOPE"',
    winnerCompanyId: '40103700067',
    registered: '2005-01-17',
    authorityName: SAMPLE_BUYER,
    price: 450000,
    report: { ...SAMPLE_REPORT, turnover: 200000 },
    offers: 3,
    decided: '2026-06-26',
    contract: { concluded: '2026-07-15', end: '2031-07-15' },
  }),
  // Three years from a stated start: one year's part is still three times the turnover.
  row({
    n: 68,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "TRĪSGADU APKOPE"',
    winnerCompanyId: '40103700068',
    registered: '2008-03-03',
    authorityName: 'Valmieras dome',
    price: 900000,
    report: { ...SAMPLE_REPORT, turnover: 100000 },
    offers: 2,
    decided: '2026-06-25',
    contract: { concluded: '2026-07-10', start: '2026-08-01', end: '2029-08-01' },
  }),
  // No stated end: compared by the whole price (about 2.2 times the turnover).
  row({
    n: 69,
    winnerName: 'Sabiedrība ar ierobežotu atbildību "BEZTERMIŅA SERVISS"',
    winnerCompanyId: '40103700069',
    registered: '2016-11-30',
    authorityName: 'Valmieras dome',
    price: 260000,
    report: { ...SAMPLE_REPORT, turnover: 120000 },
    offers: 4,
    decided: '2026-06-24',
    contract: { concluded: '2026-07-01', end: null },
  }),
];

export const FIXTURE_ROWS: AwardRow[] = [
  ...SPECIAL,
  PERSON_BUYER,
  ...Array.from({ length: 53 }, (_, index) => generated(index)),
  ...PROCEDURE_AND_TERM,
  ...SPLIT_PARTS,
];

/**
 * What the register file says about a few companies beyond the row's own
 * report: more years, with profit and equity (made up). A company not listed
 * here has only the reports its rows carry, and none when its rows carry none.
 */
export const FIXTURE_REPORTS: Record<string, PanelReport[]> = {
  '40103999001': [
    {
      periodStart: '2025-01-01',
      periodEnd: '2025-12-31',
      turnover: 1185026,
      profit: 96000,
      equity: 410000,
      employees: 140,
    },
    {
      periodStart: '2024-01-01',
      periodEnd: '2024-12-31',
      turnover: 980400,
      profit: 71200,
      equity: 314000,
      employees: 128,
    },
    {
      periodStart: '2023-01-01',
      periodEnd: '2023-12-31',
      turnover: 702000,
      profit: -12800,
      equity: 242800,
      employees: 97,
    },
  ],
};

/** The companies the fixture says were removed from the register, with the day. */
export const FIXTURE_TERMINATED: Record<string, string> = {
  '40103888999': '2026-12-01',
};
