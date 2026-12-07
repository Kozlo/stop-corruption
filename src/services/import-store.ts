import 'server-only';
import { and, asc, eq, getTableColumns, inArray, isNull, lt, sql } from 'drizzle-orm';
import { AWARD_INSERT_CHUNK } from '@/constants/import';
import { getDb, type Database } from '@/lib/db';
import { awards, companies, importDays, replacements } from '@/lib/schema';
import type { AwardRecord, DayRecord, ImportStore, Replacement } from '@/types/import';
import { reportsStore } from '@/services/reports-store';

/** The new value of a column in an `ON CONFLICT DO UPDATE`. */
const excluded = (name: string) => sql.raw(`excluded."${name}"`);

const awardColumns = getTableColumns(awards);

/**
 * Everything but the key and `current` is written again on a conflict:
 * reading the same day twice changes nothing, and a row an earlier notice
 * made not current stays so.
 */
const awardUpdate = Object.fromEntries(
  Object.entries(awardColumns)
    .filter(([key]) => key !== 'id' && key !== 'current')
    .map(([key, column]) => [key, excluded(column.name)])
);

/**
 * A new row is current unless a replacement already names its notice. The
 * database decides, in the statement, so an import running at the same time
 * cannot leave a stale answer. The day's replacements are inserted before.
 */
const currentFor = (noticeId: string) =>
  sql`not exists (select 1 from ${replacements} where ${replacements.oldNoticeId} = ${noticeId}::uuid)`;

/** One statement per chunk of rows; all of them run in the day's transaction. */
export const awardStatements = ({ db, rows }: { db: Database; rows: AwardRecord[] }) =>
  Array.from({ length: Math.ceil(rows.length / AWARD_INSERT_CHUNK) }, (_, chunk) =>
    db
      .insert(awards)
      .values(
        rows
          .slice(chunk * AWARD_INSERT_CHUNK, (chunk + 1) * AWARD_INSERT_CHUNK)
          .map((row) => ({ ...row, current: currentFor(row.noticeId) }))
      )
      .onConflictDoUpdate({ target: awards.id, set: awardUpdate })
  );

export const replacementStatement = ({ db, rows }: { db: Database; rows: Replacement[] }) =>
  db.insert(replacements).values(rows).onConflictDoNothing();

/** The rows of notices a later notice replaces, which may have come days or years before. */
export const supersedeStatement = ({ db, ids }: { db: Database; ids: string[] }) =>
  db
    .update(awards)
    .set({ current: false })
    .where(sql`${awards.current} and ${inArray(awards.noticeId, ids)}`);

/** An imported day takes the new ETag; a missing or failed one keeps the last good one. */
export const dayStatement = ({ db, record }: { db: Database; record: DayRecord }) =>
  db
    .insert(importDays)
    .values(record)
    .onConflictDoUpdate({
      target: importDays.day,
      set: {
        status: record.status,
        notices: record.notices,
        rows: record.rows,
        etag: record.status === 'imported' ? record.etag : sql`${importDays.etag}`,
        importedAt: sql`now()`,
        error: record.error,
      },
    });

const saveDay = async ({
  db,
  record,
  rows,
  links,
}: {
  db: Database;
  record: DayRecord;
  rows: AwardRecord[];
  links: Replacement[];
}): Promise<void> => {
  const replaced = [...new Set(links.map((link) => link.oldNoticeId))];
  await db.batch([
    dayStatement({ db, record }),
    ...(links.length === 0 ? [] : [replacementStatement({ db, rows: links })]),
    ...awardStatements({ db, rows }),
    ...(replaced.length === 0 ? [] : [supersedeStatement({ db, ids: replaced })]),
  ]);
};

/** Latvian company winners that have no `companies` row yet. */
export const missingCompaniesQuery = ({ db, limit }: { db: Database; limit: number }) =>
  db
    .selectDistinct({ id: awards.winnerCompanyId })
    .from(awards)
    .leftJoin(companies, eq(companies.companyId, awards.winnerCompanyId))
    .where(
      and(
        eq(awards.winnerKind, 'company'),
        sql`${awards.winnerCompanyId} ~ '^[0-9]{11}$'`,
        isNull(companies.companyId)
      )
    )
    .limit(limit);

/** Ids the register did not hold when last asked, oldest first. */
export const staleCompaniesQuery = ({
  db,
  limit,
  staleBefore,
}: {
  db: Database;
  limit: number;
  staleBefore: Date;
}) =>
  db
    .select({ id: companies.companyId })
    .from(companies)
    .where(and(eq(companies.source, 'none'), lt(companies.lookedUpAt, staleBefore)))
    .orderBy(asc(companies.lookedUpAt))
    .limit(limit);

const missingCompanyIds = async ({ db, limit }: { db: Database; limit: number }) =>
  (await missingCompaniesQuery({ db, limit })).flatMap((row) => (row.id === null ? [] : [row.id]));

const staleCompanyIds = async ({
  db,
  limit,
  staleBefore,
}: {
  db: Database;
  limit: number;
  staleBefore: Date;
}) =>
  limit <= 0 ? [] : (await staleCompaniesQuery({ db, limit, staleBefore })).map((row) => row.id);

const idsOnly = <T>({ ids, read }: { ids: string[]; read: (ids: string[]) => Promise<T[]> }) =>
  ids.length === 0 ? Promise.resolve([]) : read(ids);

/** The import's database: `DATABASE_URL`'s unless a test gives another. */
export const databaseStore = ({ db = getDb() }: { db?: Database } = {}): ImportStore => {
  return {
    ...reportsStore({ db }),
    readDay: async ({ day }) => {
      const [stored] = await db
        .select({ status: importDays.status, etag: importDays.etag })
        .from(importDays)
        .where(eq(importDays.day, day));
      return stored ?? null;
    },
    saveDay: ({ record, awards: rows, replacements: links }) =>
      saveDay({ db, record, rows, links }),
    recordDay: async ({ record }) => {
      await dayStatement({ db, record });
    },
    knownCompanies: async ({ ids }) =>
      idsOnly({
        ids,
        read: (some) =>
          db
            .select({ id: companies.companyId })
            .from(companies)
            .where(inArray(companies.companyId, some)),
      }).then((found) => found.map((row) => row.id)),
    companiesToLookUp: async ({ limit, staleBefore }) => {
      const missing = await missingCompanyIds({ db, limit });
      const stale = await staleCompanyIds({ db, limit: limit - missing.length, staleBefore });
      return [...missing, ...stale];
    },
    saveCompanies: async ({ companies: rows }) => {
      if (rows.length === 0) return;
      await db
        .insert(companies)
        .values(rows)
        .onConflictDoUpdate({
          target: companies.companyId,
          set: {
            registered: excluded('registered'),
            closed: excluded('closed'),
            terminated: excluded('terminated'),
            source: excluded('source'),
            lookedUpAt: sql`now()`,
          },
        });
    },
  };
};
