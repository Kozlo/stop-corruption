import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { asc, eq } from 'drizzle-orm';
import { describe, expect, it } from 'vitest';
import { awards, companies, companyReports } from '@/lib/schema';
import { applyMigrations, openTestDatabase } from '@/test-support/test-database';

const SLOW = 30_000;

const NOTICE = '11111111-1111-4111-8111-111111111111';

const newClient = () => new PGlite({ extensions: { pg_trgm } });

/** An award row with only the columns that have no default. */
const oldRow = ({ id }: { id: string }) => ({
  id,
  noticeId: NOTICE,
  noticeType: 'pil-award',
  day: '2025-01-01',
  buyerKind: 'public' as const,
  winnerKind: 'company' as const,
  framework: false,
  cancelled: false,
  current: true,
});

describe('the migrations', () => {
  it(
    'apply in order to an empty database and make every table the schema names',
    async () => {
      const client = newClient();
      const { db } = await openTestDatabase({ client });
      const { rows } = await client.query<{ name: string }>(
        "select tablename as name from pg_tables where schemaname = 'public' order by 1"
      );
      expect(rows.map((row) => row.name)).toEqual([
        'awards',
        'companies',
        'company_reports',
        'import_days',
        'replacements',
      ]);
      expect(await db.select().from(companyReports)).toEqual([]);
      await client.close();
    },
    SLOW
  );

  it(
    'fill parties for the rows already there: 2 on both parties of a group, 1 on a single winner',
    async () => {
      const client = newClient();
      // The database as production has it before this change: the first two migrations.
      const { db } = await openTestDatabase({ client, migrations: 2 });
      await client.query(
        `insert into awards (id, notice_id, notice_type, day, buyer_kind, winner_kind, framework, cancelled, current)
         values ($1, $4, 'pil-award', '2025-01-01', 'public', 'company', false, false, true),
                ($2, $4, 'pil-award', '2025-01-01', 'public', 'company', false, false, true),
                ($3, $4, 'pil-award', '2025-01-01', 'public', 'company', false, false, true)`,
        ['n:1:2:3:0', 'n:1:2:3:1', 'n:1:2:4:0', NOTICE]
      );
      // Ten parties (index 10 has two digits), and a winner whose own part holds a colon.
      for (let party = 0; party <= 10; party += 1)
        await client.query(
          `insert into awards (id, notice_id, notice_type, day, buyer_kind, winner_kind, framework, cancelled, current)
           values ($1, $2, 'pil-award', '2025-01-01', 'public', 'company', false, false, true)`,
          [`n:2:2:5:${party}`, NOTICE]
        );
      for (const id of ['n:3:2:a:b:0', 'n:3:2:a:b:1', 'n:3:2:a:0'])
        await client.query(
          `insert into awards (id, notice_id, notice_type, day, buyer_kind, winner_kind, framework, cancelled, current)
           values ($1, $2, 'pil-award', '2025-01-01', 'public', 'company', false, false, true)`,
          [id, NOTICE]
        );
      await applyMigrations({ client });
      const rows = await db
        .select({ id: awards.id, parties: awards.parties })
        .from(awards)
        .orderBy(asc(awards.id));
      expect(rows.filter((row) => row.id.startsWith('n:1:'))).toEqual([
        { id: 'n:1:2:3:0', parties: 2 },
        { id: 'n:1:2:3:1', parties: 2 },
        { id: 'n:1:2:4:0', parties: 1 },
      ]);
      const ten = rows.filter((row) => row.id.startsWith('n:2:'));
      expect(ten).toHaveLength(11);
      expect(ten.every((row) => row.parties === 11)).toBe(true);
      // `n:3:2:a:b` has two parties; `n:3:2:a` is another winner, alone, and not counted with it.
      expect(rows.filter((row) => row.id.startsWith('n:3:'))).toEqual([
        { id: 'n:3:2:a:0', parties: 1 },
        { id: 'n:3:2:a:b:0', parties: 2 },
        { id: 'n:3:2:a:b:1', parties: 2 },
      ]);
      // A row written after the migration takes the default.
      await db.insert(awards).values(oldRow({ id: 'n:9:9:9:0' }));
      const [later] = await db
        .select({ parties: awards.parties })
        .from(awards)
        .where(eq(awards.id, 'n:9:9:9:0'));
      expect(later?.parties).toBe(1);
      const [company] = await db
        .insert(companies)
        .values({ companyId: '40000000001', source: 'datastore' })
        .returning({ checked: companies.reportsCheckedAt });
      expect(company?.checked).toBeNull();
      await client.close();
    },
    SLOW
  );
});
