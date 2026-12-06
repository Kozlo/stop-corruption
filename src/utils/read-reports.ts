import { z } from 'zod';
import {
  LATVIAN_ID_PATTERN,
  MAX_EMPLOYEES,
  MAX_REPORT_FIGURE,
  REPORT_CURRENCY,
  REPORT_SCALES,
} from '@/constants/import';
import type { CompanyReport } from '@/types/import';

/** One row of the datastore's answer: a report joined to its income statement and balance sheet. */
const recordSchema = z.object({
  regcode: z.union([z.number(), z.string()]),
  id: z.number().int().positive(),
  year_started_on: z.string(),
  year_ended_on: z.string(),
  employees: z.number().int().min(0).max(MAX_EMPLOYEES).nullish(),
  rounded_to_nearest: z.string().nullish(),
  currency: z.string().nullish(),
  created_at: z.string().nullish(),
  net_turnover: z.number().nullish(),
  net_income: z.number().nullish(),
  equity: z.number().nullish(),
});

type ReportRecord = z.infer<typeof recordSchema>;

/** A report and the moment it was entered in the register, which decides between two of one period. */
export interface ReportCandidate {
  report: CompanyReport;
  created: string | null;
}

const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/** `2021-12-31T00:00:00` as `2021-12-31`; anything that does not start with a real calendar day is null. */
export const toDay = ({ value }: { value: string | null | undefined }): string | null => {
  const day = value?.slice(0, 10) ?? '';
  if (!DAY_PATTERN.test(day)) return null;
  const [year = 0, month = 0, date = 0] = day.split('-').map(Number);
  const real = new Date(Date.UTC(year, month - 1, date));
  // `Date.UTC` turns 30 February into 2 March and years 0 to 99 into 19xx: only an exact round trip is a day.
  const roundTrip = `${String(real.getUTCFullYear()).padStart(4, '0')}-${String(real.getUTCMonth() + 1).padStart(2, '0')}-${String(real.getUTCDate()).padStart(2, '0')}`;
  return roundTrip === day && year >= 100 ? day : null;
};

/** What a figure is multiplied by: 1 for `ONES`, 1,000 for `THOUSANDS`, null for any other scale. */
export const scaleOf = ({
  roundedToNearest,
}: {
  roundedToNearest: string | null | undefined;
}): number | null => {
  const key = roundedToNearest ?? '';
  return Object.hasOwn(REPORT_SCALES, key) ? (REPORT_SCALES[key] ?? null) : null;
};

/** A figure in euros, to the cent. Null stays null: the statement has no such figure. */
export const scaleFigure = ({
  value,
  scale,
}: {
  value: number | null | undefined;
  scale: number;
}): number | null =>
  value === null || value === undefined ? null : Math.round(value * scale * 100) / 100;

/** The register's number as the 11 digits the app keys companies by; null for anything else. */
const companyIdOf = (regcode: ReportRecord['regcode']): string | null => {
  const id = String(regcode).padStart(11, '0');
  return LATVIAN_ID_PATTERN.test(id) ? id : null;
};

/** True for a missing figure and for one the `numeric(16, 2)` column holds. */
const fitsColumn = ({ figure }: { figure: number | null }): boolean =>
  figure === null || (Number.isFinite(figure) && Math.abs(figure) < MAX_REPORT_FIGURE);

const buildCandidate = ({
  record,
  companyId,
  scale,
}: {
  record: ReportRecord;
  companyId: string;
  scale: number;
}): ReportCandidate | null => {
  const periodEnd = toDay({ value: record.year_ended_on });
  const periodStart = toDay({ value: record.year_started_on });
  if (periodEnd === null || periodStart === null) return null;
  const turnover = scaleFigure({ value: record.net_turnover, scale });
  const profit = scaleFigure({ value: record.net_income, scale });
  const equity = scaleFigure({ value: record.equity, scale });
  if ([turnover, profit, equity].some((figure) => !fitsColumn({ figure }))) return null;
  const report: CompanyReport = {
    companyId,
    periodEnd,
    periodStart,
    turnover,
    profit,
    equity,
    employees: record.employees ?? null,
    statementId: record.id,
    filed: toDay({ value: record.created_at }),
  };
  return { report, created: record.created_at ?? null };
};

/**
 * One record as a report, or null when it cannot be read as one: a shape the
 * datastore does not document, a number that is not a company's, a currency
 * other than euros, a scale other than ones or thousands, a period with no real day, a figure or a head count the columns cannot hold.
 * Such a statement is left out, never guessed.
 */
export const toCandidate = ({ record }: { record: unknown }): ReportCandidate | null => {
  const parsed = recordSchema.safeParse(record);
  if (!parsed.success || parsed.data.currency !== REPORT_CURRENCY) return null;
  const companyId = companyIdOf(parsed.data.regcode);
  const scale = scaleOf({ roundedToNearest: parsed.data.rounded_to_nearest });
  if (companyId === null || scale === null) return null;
  return buildCandidate({ record: parsed.data, companyId, scale });
};

/** True when `a` counts over `b`: entered later, then (or when neither says when) the higher id. */
const isNewer = ({ a, b }: { a: ReportCandidate; b: ReportCandidate }): boolean => {
  const createdA = a.created ?? '';
  const createdB = b.created ?? '';
  if (createdA !== createdB) return createdA > createdB;
  return a.report.statementId > b.report.statementId;
};

/**
 * One report per company and period end. Where the register holds two (a
 * correction), the one entered last counts, then the one with the highest id.
 */
export const pickNewest = ({ candidates }: { candidates: ReportCandidate[] }): CompanyReport[] => {
  const kept = new Map<string, ReportCandidate>();
  for (const candidate of candidates) {
    const key = `${candidate.report.companyId}:${candidate.report.periodEnd}`;
    const before = kept.get(key);
    if (before === undefined || isNewer({ a: candidate, b: before })) kept.set(key, candidate);
  }
  return [...kept.values()].map((candidate) => candidate.report);
};

/** The datastore's records as reports, and how many were left out as unreadable. */
export const readReports = ({
  records,
}: {
  records: unknown[];
}): { reports: CompanyReport[]; leftOut: number } => {
  const candidates = records.flatMap((record) => {
    const candidate = toCandidate({ record });
    return candidate === null ? [] : [candidate];
  });
  return {
    reports: pickNewest({ candidates }),
    leftOut: records.length - candidates.length,
  };
};
