import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { awards } from '@/lib/schema';
import { loadBuyerPanel } from '@/services/awards-panels';
import { award, database, ids, page, total, testState } from '@/test-support/awards-database-kit';
import { openTestDatabase } from '@/test-support/test-database';
import type { AwardsQuery } from '@/types/award';

// The kind of procedure, the mark "one tender in a competition", their two
// filters and the buyer's counts, on the list's own SQL (PGlite).

const client = new PGlite({ extensions: { pg_trgm } });

beforeAll(async () => {
  Object.assign(testState, await openTestDatabase({ client }));
}, 30_000);

beforeEach(async () => {
  await testState.reset?.();
});

afterAll(async () => {
  await client.close();
});

/** The winners' names the page lists, in name order. */
const found = async (changes: Partial<AwardsQuery>) => ids(await page(changes)).sort();

describe('the kind of procedure', () => {
  const seed = () =>
    database()
      .insert(awards)
      .values([
        award({ n: 1, procedureType: 'open' }),
        award({ n: 2, procedureType: 'neg-wo-call' }),
        award({ n: 3, noticeType: 'pil-exante' }), // a voluntary notice states no type of its own here
        award({ n: 4, noticeType: 'sps-exante', procedureType: 'open' }),
        award({ n: 5, noticeType: 'mk-result' }),
        award({ n: 6, procedureType: 'restricted' }),
        award({ n: 7, noticeType: 'sps-iv-result' }),
      ]);

  it('is direct, competition or unstated, as the notice type and the procedure type say', async () => {
    await seed();
    const rows = await page({ sort: 'winner', direction: 'asc' });
    expect(rows.map((row) => [row.winnerName, row.procedureKind])).toEqual([
      ['Paraugs 1', 'competition'],
      ['Paraugs 2', 'direct'],
      ['Paraugs 3', 'direct'],
      ['Paraugs 4', 'direct'],
      ['Paraugs 5', 'unstated'],
      ['Paraugs 6', 'competition'],
      ['Paraugs 7', 'unstated'],
    ]);
  });

  it('filters by each kind, and the count is the page’s', async () => {
    await seed();
    const expected = {
      competition: ['Paraugs 1', 'Paraugs 6'],
      direct: ['Paraugs 2', 'Paraugs 3', 'Paraugs 4'],
      unstated: ['Paraugs 5', 'Paraugs 7'],
    } as const;
    for (const procedure of ['competition', 'direct', 'unstated'] as const) {
      expect(await found({ procedure })).toEqual(expected[procedure]);
      expect(await total({ procedure })).toBe(expected[procedure].length);
    }
  });

  it('is unstated, and never marked, on a row imported before the facts were read', async () => {
    await database()
      .insert(awards)
      .values(award({ n: 1, offers: 1 }));
    const [row] = await page();
    expect(row).toMatchObject({ procedureKind: 'unstated', oneTender: false, termDays: null });
    expect(await total({ procedure: 'unstated' })).toBe(1);
    expect(await total({ single: true })).toBe(0);
  });
});

describe('the mark "one tender in a competition"', () => {
  const marked = { offers: 1, procedureType: 'open', lotFramework: 'none' };

  const seed = () =>
    database()
      .insert(awards)
      .values([
        award({ n: 1, ...marked }),
        award({ n: 2, ...marked, lotFramework: null }), // the lot says nothing: not a framework
        award({ n: 3, ...marked, offers: 2 }),
        award({ n: 4, ...marked, offers: null }),
        award({ n: 5, ...marked, procedureType: 'neg-wo-call' }),
        award({ n: 6, ...marked, noticeType: 'pil-exante' }),
        award({ n: 7, ...marked, procedureType: null }),
        award({ n: 8, ...marked, framework: true, price: null }),
        award({ n: 9, ...marked, lotFramework: 'fa-wo-rc' }),
      ]);

  it('is on a competition with one tender that is not a framework, and off when any condition fails', async () => {
    await seed();
    const rows = await page({ sort: 'winner', direction: 'asc' });
    expect(rows.map((row) => row.oneTender)).toEqual([
      true,
      true,
      false,
      false,
      false,
      false,
      false,
      false,
      false,
    ]);
  });

  it('is what the single filter keeps, in the page and the count', async () => {
    await seed();
    expect(await found({ single: true })).toEqual(['Paraugs 1', 'Paraugs 2']);
    expect(await total({ single: true })).toBe(2);
    expect(await total({ single: false })).toBe(9);
  });

  it('combines with the kind and the other filters', async () => {
    await seed();
    expect(await total({ single: true, procedure: 'direct' })).toBe(0);
    expect(await total({ single: true, procedure: 'competition' })).toBe(2);
    expect(await total({ single: true, offersMin: 2 })).toBe(0);
  });
});

describe('the buyer’s counts', () => {
  const BUYER = '90000000001';

  it('count the competitions that are not a framework and state a number of tenders, and those with one', async () => {
    const mine = { authorityId: BUYER, procedureType: 'open' };
    await database()
      .insert(awards)
      .values([
        award({ n: 1, ...mine, offers: 1 }),
        award({ n: 2, ...mine, offers: 3 }),
        award({ n: 3, ...mine, offers: null }),
        award({ n: 4, ...mine, offers: 1, procedureType: 'neg-wo-call' }),
        award({ n: 5, ...mine, offers: 1, noticeType: 'pil-exante' }),
        award({ n: 6, ...mine, offers: 1, procedureType: null }),
        award({ n: 7, ...mine, offers: 1, lotFramework: 'fa-mix' }),
        award({ n: 8, ...mine, offers: 1, framework: true, price: null }),
        award({ n: 9, ...mine, offers: 1, authorityId: '90000000002' }),
      ]);
    const panel = await loadBuyerPanel({ db: database(), authorityId: BUYER });
    expect(panel).toMatchObject({ contracts: 8, withOffers: 2, singleOffer: 1 });
    // The share and the mark count the same rows (each row here is its own lot).
    expect(await total({ authorityId: BUYER, single: true })).toBe(panel.singleOffer);
  });

  it('count a lot once, however many winning parties share it', async () => {
    const NOTICE = '00000000-0000-0000-0000-0000000000aa';
    const row = ({
      n,
      lot,
      party,
      offers,
    }: {
      n: number;
      lot: number;
      party: number;
      offers: number;
    }) => ({
      ...award({
        n,
        authorityId: BUYER,
        procedureType: 'open',
        offers,
        parties: lot === 1 ? 3 : 1,
      }),
      id: `${NOTICE}:LOT-000${lot}:CON-000${lot}:TEN-000${lot}:${party}`,
      noticeId: NOTICE,
    });
    await database()
      .insert(awards)
      .values([
        // A group of three won the first lot, which drew one tender; the second drew five.
        row({ n: 1, lot: 1, party: 0, offers: 1 }),
        row({ n: 2, lot: 1, party: 1, offers: 1 }),
        row({ n: 3, lot: 1, party: 2, offers: 1 }),
        row({ n: 4, lot: 2, party: 0, offers: 5 }),
      ]);
    const panel = await loadBuyerPanel({ db: database(), authorityId: BUYER });
    expect(panel).toMatchObject({ contracts: 4, withOffers: 2, singleOffer: 1 });
    // The mark and the filter stay per row: each of the group's three rows is marked.
    expect(await total({ authorityId: BUYER, single: true })).toBe(3);
  });

  it('count nothing for a buyer whose rows were imported before the facts were read', async () => {
    await database()
      .insert(awards)
      .values([1, 2].map((n) => award({ n, authorityId: BUYER, offers: 1 })));
    const panel = await loadBuyerPanel({ db: database(), authorityId: BUYER });
    expect(panel).toMatchObject({ contracts: 2, withOffers: 0, singleOffer: 0 });
  });
});
