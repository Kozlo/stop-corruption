import 'server-only';
import { and, asc, count, eq, inArray, isNull, lt, or, sql } from 'drizzle-orm';
import { REPORT_INSERT_CHUNK } from '@/constants/import';
import type { Database } from '@/lib/db';
import { companies, companyReports } from '@/lib/schema';
import type { CompanyReport, ReportsStore } from '@/types/import';

/** In the register, and never asked for reports or asked before `checkedBefore`. */
const isDue = ({ checkedBefore }: { checkedBefore: Date }) =>
  and(
    eq(companies.source, 'datastore'),
    or(isNull(companies.reportsCheckedAt), lt(companies.reportsCheckedAt, checkedBefore))
  );

/** The companies whose reports are due: never asked first, then the longest unasked. */
export const reportsDueQuery = ({
  db,
  limit,
  checkedBefore,
}: {
  db: Database;
  limit: number;
  checkedBefore: Date;
}) =>
  db
    .select({ id: companies.companyId })
    .from(companies)
    .where(isDue({ checkedBefore }))
    .orderBy(sql`${companies.reportsCheckedAt} asc nulls first`, asc(companies.companyId))
    .limit(limit);

export const reportsDueCountQuery = ({
  db,
  checkedBefore,
}: {
  db: Database;
  checkedBefore: Date;
}) => db.select({ due: count() }).from(companies).where(isDue({ checkedBefore }));

/**
 * The statements of one save, for `db.batch` (one transaction): the reports of
 * each company the answer has statements for are deleted and written again
 * (inserted, or updated where a concurrent save already wrote the row), and
 * the check time of every company in `ids` is set. A report the register
 * withdrew is gone after it when the company has another; a company the answer
 * has nothing for keeps its rows and is only marked checked. Saving the same
 * answer twice leaves the same rows. Reports for a company not in `ids` are
 * not written.
 */
export const saveReportsStatements = ({
  db,
  ids,
  reports,
}: {
  db: Database;
  ids: string[];
  reports: CompanyReport[];
}) => {
  const asked = new Set(ids);
  const rows = reports.filter((report) => asked.has(report.companyId));
  const answered = [...new Set(rows.map((report) => report.companyId))];
  const inserts = Array.from({ length: Math.ceil(rows.length / REPORT_INSERT_CHUNK) }, (_, chunk) =>
    db
      .insert(companyReports)
      .values(rows.slice(chunk * REPORT_INSERT_CHUNK, (chunk + 1) * REPORT_INSERT_CHUNK))
      .onConflictDoUpdate({
        target: [companyReports.companyId, companyReports.periodEnd],
        set: {
          periodStart: sql`excluded.period_start`,
          turnover: sql`excluded.turnover`,
          profit: sql`excluded.profit`,
          equity: sql`excluded.equity`,
          employees: sql`excluded.employees`,
          statementId: sql`excluded.statement_id`,
          filed: sql`excluded.filed`,
        },
      })
  );
  return [
    db.delete(companyReports).where(inArray(companyReports.companyId, answered)),
    ...inserts,
    markStatement({ db, ids }),
  ] as const;
};

const markStatement = ({ db, ids }: { db: Database; ids: string[] }) =>
  db
    .update(companies)
    .set({ reportsCheckedAt: sql`now()` })
    .where(inArray(companies.companyId, ids));

/** The reports' part of the import's database. */
export const reportsStore = ({ db }: { db: Database }): ReportsStore => ({
  reportsDue: async ({ limit, checkedBefore }) =>
    limit <= 0 ? [] : (await reportsDueQuery({ db, limit, checkedBefore })).map((row) => row.id),
  countReportsDue: async ({ checkedBefore }) => {
    const [row] = await reportsDueCountQuery({ db, checkedBefore });
    return row?.due ?? 0;
  },
  saveReports: async ({ ids, reports }) => {
    if (ids.length === 0) return;
    const [first, ...rest] = saveReportsStatements({ db, ids, reports });
    await db.batch([first, ...rest]);
  },
  markReportsChecked: async ({ ids }) => {
    if (ids.length === 0) return;
    await markStatement({ db, ids });
  },
});
