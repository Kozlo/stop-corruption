import type { Database } from '@/lib/db';
import { countAwards, selectAwardsPage } from '@/services/awards';
import type { AwardRow, AwardsQuery } from '@/types/award';
import { toSearchText } from '@/utils/search-text';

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
  offers?: number | null;
  authorityId?: string | null;
  /** Default `pil-award`. */
  noticeType?: string;
  /** The ten side facts default to null, as on a row imported before they were read. */
  procedureType?: string | null;
  directReason?: string | null;
  lotFramework?: string | null;
  concluded?: string | null;
  contractStart?: string | null;
  contractEnd?: string | null;
  legalBasis?: string | null;
  nature?: string | null;
  cpv?: string | null;
  /** What the contract is for, as published; the row then needs a buyer with a name (`authorityId`). */
  title?: string | null;
  /** The procedure the row belongs to; default none (the notice then stands for it). */
  procedure?: number;
  /** The notice the row came from; default 1 (every row of one notice). */
  notice?: number;
}

const uuidOf = (n: number): string => `00000000-0000-0000-0000-${String(n).padStart(12, '0')}`;

// A buyer with a number has a name too (the table's check).
const buyerOf = ({ authorityId = null }: Fields) =>
  authorityId === null
    ? { authorityId, authorityName: null, authoritySearch: null }
    : {
        authorityId,
        authorityName: `Pircējs ${authorityId}`,
        authoritySearch: `pircejs ${authorityId}`,
      };

const boughtOf = ({ cpv = null, title = null }: Fields) => ({
  cpv,
  title,
  titleSearch: title === null ? null : toSearchText({ text: title }),
});

const factsOf = ({
  offers = null,
  procedureType = null,
  directReason = null,
  lotFramework = null,
  concluded = null,
  contractStart = null,
  contractEnd = null,
  legalBasis = null,
  nature = null,
}: Fields) => ({
  offers,
  procedureType,
  directReason,
  lotFramework,
  concluded,
  contractStart,
  contractEnd,
  legalBasis,
  nature,
});

export const award = (fields: Fields) => ({
  id: `00000000-0000-0000-0000-${String(fields.n).padStart(12, '0')}:1:1:${fields.n}:0`,
  noticeId: uuidOf(fields.notice ?? 1),
  procedureId: fields.procedure === undefined ? null : uuidOf(fields.procedure),
  noticeType: fields.noticeType ?? 'pil-award',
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
  ...buyerOf(fields),
  ...boughtOf(fields),
  ...factsOf(fields),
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
