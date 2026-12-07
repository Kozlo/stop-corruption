import type { Database } from '@/lib/db';
import { countAwards, selectAwardsPage } from '@/services/awards';
import type { AwardRow, AwardsQuery } from '@/types/award';

// The list's SQL on a real Postgres (PGlite), through Neon's own driver:
// `test-database.ts` says how, and what that does not prove. The companies are made up
// (numbers like 40000000001). A test file opens PGlite itself and fills `testState`.

export const testState: { db?: Database; reset?: () => Promise<void> } = {};

export const database = (): Database => {
  if (testState.db === undefined) throw new Error('The test database is not open');
  return testState.db;
};

const ALL: AwardsQuery = { authority: '', winner: '', sort: 'decided', direction: 'desc', page: 1 };

const company = (n: number): string => `4000000${String(n).padStart(4, '0')}`;

interface Fields {
  n: number;
  company?: number;
  price?: number | null;
  decided?: string | null;
  parties?: number;
  framework?: boolean;
}

export const award = (fields: Fields) => ({
  id: `00000000-0000-0000-0000-${String(fields.n).padStart(12, '0')}:1:1:${fields.n}:0`,
  noticeId: '00000000-0000-0000-0000-000000000001',
  noticeType: 'competition-result',
  day: '2026-06-01',
  decided: fields.decided === undefined ? '2026-06-01' : fields.decided,
  buyerKind: 'public' as const,
  winnerName: `Paraugs ${fields.n}`,
  winnerSearch: `paraugs ${fields.n}`,
  winnerCompanyId: company(fields.company ?? fields.n),
  winnerKind: 'company' as const,
  price: fields.price === undefined ? 1000 : fields.price,
  framework: fields.framework ?? false,
  cancelled: false,
  current: true,
  parties: fields.parties ?? 1,
});

export const report = ({
  company: n,
  end,
  turnover,
  employees = 5,
}: {
  company: number;
  end: string;
  turnover: number | null;
  employees?: number;
}) => ({
  companyId: company(n),
  periodStart: `${Number(end.slice(0, 4))}-01-01`,
  periodEnd: end,
  turnover,
  employees,
  statementId: Number(`${n}${end.slice(0, 4)}`),
});

export const page = async (changes: Partial<AwardsQuery> = {}): Promise<AwardRow[]> => {
  const db = database();
  const query = { ...ALL, ...changes };
  return selectAwardsPage({ db, query, page: 1 });
};

export const total = async (changes: Partial<AwardsQuery> = {}): Promise<number> => {
  const db = database();
  const [{ total: found } = { total: 0 }] = await countAwards({
    db,
    query: { ...ALL, ...changes },
  });
  return found;
};

export const ids = (rows: AwardRow[]): string[] => rows.map((row) => row.winnerName ?? '');
