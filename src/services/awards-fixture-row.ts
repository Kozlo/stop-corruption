import 'server-only';
import { NO_LOT_FRAMEWORK, REPORT_MAX_AGE_MONTHS } from '@/constants/awards';
import type { AwardRow, BuyerKind } from '@/types/award';
import { contractTermDays } from '@/utils/contract-term';
import { isOneTender, procedureKind } from '@/utils/procedure-kind';
import { isAtSmallLimit } from '@/utils/small-limit';

/**
 * How one made-up row for the browser checks is built (`awards-fixture-rows.ts`
 * holds the rows): the fields a row is written with, and what the query
 * derives from them, by the same rules (`COMPARABLE` in `awards.ts`, the
 * kind, the mark and the term in `src/utils`).
 */

const DAY = 86_400_000;

const daysBetween = ({ from, to }: { from: string; to: string }): number =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);

const addDays = ({ day, days }: { day: string; days: number }): string =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

interface Report {
  start: string;
  end: string;
  turnover: number;
  employees: number | null;
}

/** The same rule as `COMPARABLE` in `awards.ts`, written for one row. */
export const isComparable = ({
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
  if (price === null || price <= 0 || parties !== 1 || framework || report === undefined)
    return false;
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
  /** Defaults: `mk-result` for a project buyer, `sps-award` for a service buyer, else `pil-award`. */
  noticeType?: string;
  /** Default `open`, and null for `mk-result`, whose notices state none. */
  procedureType?: string | null;
  /** The stated reason for awarding without a call; default none. */
  directReason?: string;
  /** The legal basis (`law-9` for a small procurement) and the nature; default none and `supplies`. */
  legalBasis?: string;
  nature?: string;
  /** What was bought. Default: one of `CPV_CODES` by the row's number; null for a notice that states none. */
  cpv?: string | null;
  /** What the contract is for. Default: one of `TITLES` by the row's number, and null where a person won or bought. */
  title?: string | null;
  /** The contract's days. Default: concluded 20 days after the decision, ending 365 days later. */
  contract?: { concluded: string | null; start?: string; end: string | null };
}

/** Office supplies, roads, software, the vocabulary's longest name, food, and cleaning. */
const CPV_CODES = [
  '30192000-1',
  '45233120-6',
  '48000000-8',
  '66519000-7',
  '15000000-8',
  '90910000-9',
];

/** One for each of `CPV_CODES`, one of them long: about one real title in ten is longer than 145 letters. */
const TITLES = [
  'Biroja papīra un kancelejas preču piegāde',
  'Parauga ielas seguma atjaunošana posmā no Pirmās ielas līdz Otrajai ielai',
  'Dokumentu vadības sistēmas uzturēšana un pilnveidošana',
  'Pašvaldības kapitālsabiedrību darbinieku veselības un nelaimes gadījumu apdrošināšana, tai skaitā stacionārā ārstēšana, maksas ambulatorā palīdzība un sports',
  'Dārzeņu piegāde skolām',
  'Telpu uzkopšana',
];

/** A private person's contract has no title (`contractTitle`). */
const titleOf = (fields: Fields): string | null => {
  if (fields.title !== undefined) return fields.title;
  if (fields.winnerKind === 'person' || fields.authorityName === null) return null;
  return TITLES[fields.n % TITLES.length] ?? null;
};

const NOTICE_TYPES: Record<BuyerKind, string> = {
  public: 'pil-award',
  project: 'mk-result',
  service: 'sps-award',
};

/**
 * The lot's framework kind, by row id, for the rows whose lot is a framework
 * agreement though the contract has its own price (every other row's lot says
 * `none`). `awards-fixture.ts` reads it for the buyer's counts, which leave
 * such a row out as the mark does.
 */
export const FIXTURE_LOT_FRAMEWORKS: Record<string, string> = { 'fixture:66': 'fa-wo-rc' };

/** The mark "at the limit", by the rule in `src/utils/small-limit.ts`. */
const atLimitOf = (fields: Fields): boolean =>
  isAtSmallLimit({
    legalBasis: fields.legalBasis ?? null,
    nature: fields.nature ?? 'supplies',
    price: fields.price,
  });

/** The kind of procedure, the mark and the term, by the rules in `src/utils` the query's SQL agrees with. */
const procedureFields = (
  fields: Fields
): Pick<AwardRow, 'procedureKind' | 'oneTender' | 'atLimit' | 'termDays'> => {
  const noticeType = fields.noticeType ?? NOTICE_TYPES[fields.buyerKind ?? 'public'];
  const procedureType =
    fields.procedureType === undefined
      ? noticeType === 'mk-result'
        ? null
        : 'open'
      : fields.procedureType;
  const kind = procedureKind({
    noticeType,
    procedureType,
    directReason: fields.directReason ?? null,
  });
  const concluded = addDays({ day: fields.decided, days: 20 });
  const contract = fields.contract ?? { concluded, end: addDays({ day: concluded, days: 365 }) };
  return {
    procedureKind: kind,
    oneTender: isOneTender({
      offers: fields.offers,
      kind,
      framework: fields.framework ?? false,
      lotFramework: FIXTURE_LOT_FRAMEWORKS[`fixture:${fields.n}`] ?? NO_LOT_FRAMEWORK,
    }),
    atLimit: atLimitOf(fields),
    termDays: contractTermDays({
      concluded: contract.concluded,
      contractStart: contract.start ?? null,
      contractEnd: contract.end,
    }),
  };
};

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

/** One number per buyer name, so that a buyer's rows share it (made up: 4000 and seven digits). */
const authorityIdOf = (name: string): string => {
  const sum = Array.from(name).reduce(
    (total, letter) => (total * 31 + letter.charCodeAt(0)) % 9_000_000,
    7
  );
  return `4000${String(1_000_000 + sum)}`;
};

export const row = (fields: Fields): AwardRow => ({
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
  authorityId: fields.authorityName === null ? null : authorityIdOf(fields.authorityName),
  buyerKind: fields.buyerKind ?? 'public',
  price: fields.price,
  framework: fields.framework ?? false,
  offers: fields.offers,
  decided: fields.decided,
  eisUrl: fields.eis === false ? null : `https://example.test/eis/${fields.n}`,
  title: titleOf(fields),
  cpv: fields.cpv === undefined ? (CPV_CODES[fields.n % CPV_CODES.length] ?? null) : fields.cpv,
  ...reportFields(fields),
  ...procedureFields(fields),
});

export const YEAR_2025 = { start: '2025-01-01', end: '2025-12-31' };
