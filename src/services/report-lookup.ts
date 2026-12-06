import 'server-only';
import { z } from 'zod';
import {
  BALANCE_SHEETS_RESOURCE_ID,
  INCOME_STATEMENTS_RESOURCE_ID,
  LATVIAN_ID_PATTERN,
  REGISTER_SQL_URL,
  REGISTER_TIMEOUT_MS,
  REPORT_SOURCE_TYPE,
  REPORTS_FROM,
  REPORTS_RESOURCE_ID,
} from '@/constants/import';
import type { ReportSource } from '@/types/import';
import { readReports } from '@/utils/read-reports';

/** The envelope only: each record is read on its own, so one odd statement cannot sink the batch. */
const responseSchema = z.object({
  success: z.literal(true),
  result: z.object({ records: z.array(z.unknown()), records_truncated: z.boolean().nullish() }),
});

/**
 * The statement for these ids: each company's own annual reports (never a
 * group's) for years that ended in 2020 or later, with turnover, profit and
 * equity. Only 11-digit ids can reach it: anything else is dropped here,
 * whatever the caller checked (the datastore takes the whole statement as
 * text, so nothing else may be put in it).
 */
export const reportsSql = ({ ids }: { ids: string[] }): string | null => {
  const valid = ids.filter((id) => LATVIAN_ID_PATTERN.test(id));
  if (valid.length === 0) return null;
  return [
    'SELECT f.legal_entity_registration_number AS regcode, f.id, f.year_started_on, f.year_ended_on,',
    'f.employees, f.rounded_to_nearest, f.currency, f.created_at,',
    'i.net_turnover, i.net_income, b.equity',
    `FROM "${REPORTS_RESOURCE_ID}" f`,
    `LEFT JOIN "${INCOME_STATEMENTS_RESOURCE_ID}" i ON i.statement_id = f.id`,
    `LEFT JOIN "${BALANCE_SHEETS_RESOURCE_ID}" b ON b.statement_id = f.id`,
    `WHERE f.legal_entity_registration_number IN (${valid.join(',')})`,
    `AND f.source_type = '${REPORT_SOURCE_TYPE}' AND f.year_ended_on >= '${REPORTS_FROM}'`,
  ].join(' ');
};

/**
 * One query for the ids. A company with no report is missing from the answer
 * ("asked, has none"). A statement that cannot be read is left out and counted
 * in the log. Throws when the datastore fails, answers in another shape, or cuts its answer.
 */
const lookup: ReportSource['lookup'] = async ({ ids }) => {
  const statement = reportsSql({ ids });
  if (statement === null) return [];
  const url = `${REGISTER_SQL_URL}?${new URLSearchParams({ sql: statement })}`;
  const response = await fetch(url, { signal: AbortSignal.timeout(REGISTER_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`The register's reports answered HTTP ${response.status}`);
  const { records, records_truncated: truncated } = responseSchema.parse(
    await response.json()
  ).result;
  // A cut answer would pass for a complete one: companies beyond the cut would lose their reports.
  if (truncated === true) throw new Error("The register's reports answer was cut (truncated)");
  const { reports, leftOut } = readReports({ records });
  if (leftOut > 0) console.warn(`${leftOut} annual report statement(s) left out, unreadable`);
  return reports;
};

export const datastoreReports: ReportSource = { lookup };
