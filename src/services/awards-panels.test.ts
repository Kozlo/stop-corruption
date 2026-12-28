import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import type { Database } from '@/lib/db';
import { awards, companies, companyReports } from '@/lib/schema';
import { countAwards, selectAwardsPage } from '@/services/awards';
import { loadBuyerPanel, loadWinnerPanel } from '@/services/awards-panels';
import { openTestDatabase } from '@/test-support/test-database';
import type { AwardsQuery } from '@/types/award';

// The two panels and the two exact filters, on a real Postgres (PGlite).
// Every company and buyer is made up (numbers like 40000000001).

const client = new PGlite({ extensions: { pg_trgm } });
const test: { db?: Database; reset?: () => Promise<void> } = {};

beforeAll(async () => {
  Object.assign(test, await openTestDatabase({ client }));
}, 30_000);

beforeEach(async () => {
  await test.reset?.();
});

afterAll(async () => {
  await client.close();
});

const database = (): Database => {
  if (test.db === undefined) throw new Error('The test database is not open');
  return test.db;
};

const ALL: AwardsQuery = { authority: '', winner: '', sort: 'decided', direction: 'desc', page: 1 };

const WINNER = '40000000001';
const OTHER_WINNER = '40000000002';
const BUYER = '90000000001';
const OTHER_BUYER = '90000000002';

interface Fields {
  n: number;
  winner?: string | null;
  winnerName?: string | null;
  winnerKind?: 'company' | 'foreign' | 'person';
  buyer?: string | null;
  buyerName?: string | null;
  offers?: number | null;
  decided?: string;
  current?: boolean;
  cancelled?: boolean;
}

const award = (given: Fields) => {
  const fields = {
    buyer: BUYER,
    winner: WINNER,
    offers: 3,
    decided: '2026-06-01',
    current: true,
    cancelled: false,
    winnerKind: 'company' as const,
    ...given,
  };
  const winnerName =
    fields.winnerName === undefined ? `Paraugs ${fields.winner}` : fields.winnerName;
  const buyerName = fields.buyer === null ? null : (fields.buyerName ?? `Pircējs ${fields.buyer}`);
  return {
    id: `00000000-0000-0000-0000-${String(fields.n).padStart(12, '0')}:1:1:${fields.n}:0`,
    noticeId: '00000000-0000-0000-0000-000000000001',
    noticeType: 'competition-result',
    day: '2026-06-01',
    decided: fields.decided,
    authorityName: buyerName,
    authoritySearch: buyerName?.toLowerCase() ?? null,
    authorityId: fields.buyer,
    buyerKind: 'public' as const,
    winnerName,
    winnerSearch: winnerName?.toLowerCase() ?? null,
    winnerCompanyId: fields.winner,
    winnerKind: fields.winnerKind,
    price: 1000,
    framework: false,
    offers: fields.offers,
    // A competition: the buyer's counts leave out every other kind.
    procedureType: 'open',
    cancelled: fields.cancelled,
    current: fields.current,
    parties: 1,
  };
};

const rows = async (changes: Partial<AwardsQuery>): Promise<string[]> => {
  const found = await selectAwardsPage({ db: database(), query: { ...ALL, ...changes }, page: 1 });
  return found.map((row) => row.id.split(':')[3] ?? '').sort();
};

const total = async (changes: Partial<AwardsQuery>): Promise<number> => {
  const [{ total: found } = { total: 0 }] = await countAwards({
    db: database(),
    query: { ...ALL, ...changes },
  });
  return found;
};

const report = ({ end, turnover }: { end: string; turnover: number }) => ({
  companyId: WINNER,
  periodStart: `${end.slice(0, 4)}-01-01`,
  periodEnd: end,
  turnover,
  profit: turnover / 10,
  equity: turnover / 2,
  employees: 4,
  statementId: Number(end.slice(0, 4)),
});

describe('the two exact filters', () => {
  beforeEach(async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, winner: WINNER, buyer: BUYER }),
        award({ n: 2, winner: WINNER, buyer: OTHER_BUYER }),
        award({ n: 3, winner: OTHER_WINNER, buyer: BUYER }),
        award({ n: 4, winner: null, winnerName: null, winnerKind: 'person', buyer: null }),
      ]);
  });

  it('winnerId keeps only that winner’s rows, in the page and in the count', async () => {
    expect(await rows({ winnerId: WINNER })).toEqual(['1', '2']);
    expect(await total({ winnerId: WINNER })).toBe(2);
  });

  it('authorityId keeps only that buyer’s rows, in the page and in the count', async () => {
    expect(await rows({ authorityId: BUYER })).toEqual(['1', '3']);
    expect(await total({ authorityId: BUYER })).toBe(2);
  });

  it('works with the other filters: both ids together, and an id with a price', async () => {
    expect(await rows({ winnerId: WINNER, authorityId: BUYER })).toEqual(['1']);
    expect(await total({ winnerId: WINNER, priceMin: 5000 })).toBe(0);
    expect(await total({ winnerId: WINNER, priceMax: 5000 })).toBe(2);
  });

  it('an id nobody has gives an empty list, and no id leaves every row in', async () => {
    expect(await total({ winnerId: '40000009999' })).toBe(0);
    expect(await total({})).toBe(4);
  });
});

describe('the panel of a winner', () => {
  it('counts the rows the list holds and the buyers with a number, and leaves out replaced and cancelled rows', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, buyer: BUYER }),
        award({ n: 2, buyer: BUYER }),
        award({ n: 3, buyer: OTHER_BUYER }),
        award({ n: 4, buyer: null }),
        award({ n: 5, buyer: BUYER, current: false }),
        award({ n: 6, buyer: OTHER_BUYER, cancelled: true }),
        award({ n: 7, winner: OTHER_WINNER }),
      ]);
    const panel = await loadWinnerPanel({ db: database(), winnerId: WINNER });
    expect(panel).toMatchObject({ companyId: WINNER, contracts: 4, buyers: 2 });
    // Equal to what the list itself finds for the same id.
    expect(panel.contracts).toBe(await total({ winnerId: WINNER }));
  });

  it('names the company as its newest award states it', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, decided: '2025-01-01', winnerName: 'Vecais nosaukums' }),
        award({ n: 2, decided: '2026-03-01', winnerName: 'Jaunais nosaukums' }),
        award({ n: 3, decided: '2025-06-01', winnerName: 'Vidējais nosaukums' }),
      ]);
    const panel = await loadWinnerPanel({ db: database(), winnerId: WINNER });
    expect(panel.name).toBe('Jaunais nosaukums');
  });

  it('gives the registration and the removal from the companies table, and the newest five reports, newest first', async () => {
    await database()
      .insert(awards)
      .values(award({ n: 1 }));
    await database().insert(companies).values({
      companyId: WINNER,
      registered: '2015-02-03',
      terminated: '2026-09-30',
      source: 'datastore',
    });
    await database()
      .insert(companyReports)
      .values(
        ['2019', '2020', '2021', '2022', '2023', '2024', '2025'].map((year, index) =>
          report({ end: `${year}-12-31`, turnover: 1000 * (index + 1) })
        )
      );
    const panel = await loadWinnerPanel({ db: database(), winnerId: WINNER });
    expect(panel.registered).toBe('2015-02-03');
    expect(panel.terminated).toBe('2026-09-30');
    expect(panel.reports.map((one) => one.periodEnd)).toEqual([
      '2025-12-31',
      '2024-12-31',
      '2023-12-31',
      '2022-12-31',
      '2021-12-31',
    ]);
    expect(panel.reports[0]).toMatchObject({
      turnover: 7000,
      profit: 700,
      equity: 3500,
      employees: 4,
    });
  });

  it('has no reports, no dates and no removal for a company the register file has not been asked about', async () => {
    await database()
      .insert(awards)
      .values(award({ n: 1 }));
    const panel = await loadWinnerPanel({ db: database(), winnerId: WINNER });
    expect(panel).toMatchObject({ registered: null, terminated: null, reports: [], contracts: 1 });
  });

  it('says there is nothing for a number that never won: no name, no contracts', async () => {
    const panel = await loadWinnerPanel({ db: database(), winnerId: '40000009999' });
    expect(panel).toEqual({
      companyId: '40000009999',
      name: null,
      registered: null,
      terminated: null,
      reports: [],
      contracts: 0,
      buyers: 0,
    });
  });
});

describe('the panel of a buyer', () => {
  it('counts contracts and distinct winners: a company by number, a foreign one by name, a private person never', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, winner: WINNER }),
        award({ n: 2, winner: WINNER }),
        award({ n: 3, winner: OTHER_WINNER }),
        award({ n: 4, winner: null, winnerName: 'Parauga GmbH', winnerKind: 'foreign' }),
        award({ n: 5, winner: null, winnerName: 'Parauga GmbH', winnerKind: 'foreign' }),
        award({ n: 6, winner: null, winnerName: null, winnerKind: 'person' }),
        award({ n: 7, buyer: OTHER_BUYER }),
        award({ n: 8, current: false }),
      ]);
    const panel = await loadBuyerPanel({ db: database(), authorityId: BUYER });
    expect(panel).toMatchObject({ authorityId: BUYER, contracts: 6, winners: 3 });
    expect(panel.contracts).toBe(await total({ authorityId: BUYER }));
  });

  it('counts the competitions that state a number of tenders, and those that state one', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, offers: 1 }),
        award({ n: 2, offers: 1 }),
        award({ n: 3, offers: 4 }),
        award({ n: 4, offers: null }),
        award({ n: 5, offers: 1, buyer: OTHER_BUYER }),
      ]);
    const panel = await loadBuyerPanel({ db: database(), authorityId: BUYER });
    expect(panel).toMatchObject({ contracts: 4, withOffers: 3, singleOffer: 2 });
  });

  it('names who won most often: more than once, by rows, as many as the list of the two holds', async () => {
    const wins = ({ from, times, winner }: { from: number; times: number; winner: string }) =>
      Array.from({ length: times }, (_, index) => award({ n: from + index, winner }));
    await database()
      .insert(awards)
      .values([
        ...['1', '2', '3', '4', '5', '6'].flatMap((digit, index) =>
          wins({ from: 10 * (index + 1), times: 2, winner: `4000000001${digit}` })
        ),
        ...wins({ from: 100, times: 3, winner: OTHER_WINNER }),
        award({ n: 110, winner: WINNER }),
        award({ n: 120, winner: null, winnerName: 'Parauga GmbH', winnerKind: 'foreign' }),
        award({ n: 121, winner: null, winnerName: 'Parauga GmbH', winnerKind: 'foreign' }),
        award({ n: 122, winner: null, winnerName: 'Parauga GmbH', winnerKind: 'foreign' }),
        award({ n: 123, winner: null, winnerName: 'Parauga GmbH', winnerKind: 'foreign' }),
        award({ n: 130, winner: null, winnerName: null, winnerKind: 'person' }),
        award({ n: 131, winner: null, winnerName: null, winnerKind: 'person' }),
        award({ n: 140, buyer: OTHER_BUYER, winner: WINNER }),
        award({ n: 141, winner: WINNER, current: false }),
      ]);
    const { topWinners } = await loadBuyerPanel({ db: database(), authorityId: BUYER });
    expect(topWinners.map((one) => [one.companyId ?? one.name, one.contracts])).toEqual([
      ['Parauga GmbH', 4],
      [OTHER_WINNER, 3],
      ['40000000011', 2],
      ['40000000012', 2],
      ['40000000013', 2],
    ]);
    expect(await total({ authorityId: BUYER, winnerId: OTHER_WINNER })).toBe(3);
  });

  it('names the buyer as its newest award states it', async () => {
    await database()
      .insert(awards)
      .values([
        award({ n: 1, decided: '2025-01-01', buyerName: 'Vecā iestāde' }),
        award({ n: 2, decided: '2026-03-01', buyerName: 'Jaunā iestāde' }),
      ]);
    const panel = await loadBuyerPanel({ db: database(), authorityId: BUYER });
    expect(panel.name).toBe('Jaunā iestāde');
  });

  it('says there is nothing for a number that never bought', async () => {
    const panel = await loadBuyerPanel({ db: database(), authorityId: '90000009999' });
    expect(panel).toEqual({
      authorityId: '90000009999',
      name: null,
      contracts: 0,
      winners: 0,
      withOffers: 0,
      singleOffer: 0,
      topWinners: [],
    });
  });
});
