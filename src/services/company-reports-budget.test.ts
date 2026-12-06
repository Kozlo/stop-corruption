import { afterEach, describe, expect, it, vi } from 'vitest';
import { refreshReports } from '@/services/company-reports';
import { memoryStore, reportsOf } from '@/test-support/import-fakes';

afterEach(() => vi.restoreAllMocks());

const DAY_MS = 86_400_000;
const NOW = Date.UTC(2026, 11, 6);

const idOf = (n: number) => String(40_000_000_000 + n);

describe('a batch saved one by one, against the time', () => {
  it('stops when the time is up, and leaves the rest due', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    let clock = NOW;
    // The save of a whole batch fails; the save of one company works.
    const db = memoryStore({ now: () => clock, failSave: ({ ids }) => ids.length > 1 });
    for (let n = 1; n <= 200; n += 1) {
      db.companies.set(idOf(n), {
        companyId: idOf(n),
        registered: null,
        closed: null,
        terminated: null,
        source: 'datastore',
      });
    }
    // Each save of one company takes a second.
    const store = {
      ...db.store,
      saveReports: async (args: Parameters<typeof db.store.saveReports>[0]) => {
        if (args.ids.length === 1) clock += 1000;
        await db.store.saveReports(args);
      },
    };
    const run = await refreshReports({
      deps: { store, reports: reportsOf([]), now: () => clock },
      limit: 1000,
      until: NOW + 50_000,
    });
    expect(run).toEqual({ checked: 50, reports: 0, error: null });
    expect(db.reported.saves.filter((ids) => ids.length === 1)).toHaveLength(50);
    expect(await db.store.countReportsDue({ checkedBefore: new Date(NOW - 30 * DAY_MS) })).toBe(
      150
    );
  });
});
