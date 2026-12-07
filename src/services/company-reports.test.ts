import { afterEach, describe, expect, it, vi } from 'vitest';
import { fillReports, refreshReports } from '@/services/company-reports';
import { runImport } from '@/services/import';
import { depsOf, feedOf, memoryStore, reportOf, reportsOf } from '@/test-support/import-fakes';
import type { CompanyRecord, ReportSource } from '@/types/import';

afterEach(() => vi.restoreAllMocks());

const DAY_MS = 86_400_000;
const NOW = Date.UTC(2026, 11, 6);

const idOf = (n: number) => String(40_000_000_000 + n);

const companyOf = ({
  n,
  source = 'datastore',
}: {
  n: number;
  source?: CompanyRecord['source'];
}): CompanyRecord => ({
  companyId: idOf(n),
  registered: null,
  closed: null,
  terminated: null,
  source,
});

/** A memory store holding `count` companies in the register, none checked yet. */
const storeWith = ({ count, now = () => NOW }: { count: number; now?: () => number }) => {
  const db = memoryStore({ now });
  for (let n = 1; n <= count; n += 1) db.companies.set(idOf(n), companyOf({ n }));
  return db;
};

const down: ReportSource = { lookup: () => Promise.reject(new Error('datastore offline')) };

describe('refreshReports', () => {
  it('asks in batches of 200, saves each batch with what the register gave, up to the limit', async () => {
    const db = storeWith({ count: 450 });
    const reports = reportsOf([
      reportOf({ companyId: idOf(1) }),
      reportOf({ companyId: idOf(300) }),
    ]);
    const run = await refreshReports({
      deps: { store: db.store, reports, now: () => NOW },
      limit: 1000,
      until: NOW + 1,
    });
    expect(reports.asked.map((ids) => ids.length)).toEqual([200, 200, 50]);
    expect(run).toEqual({ checked: 450, reports: 2, error: null });
    expect(db.reported.reports.get(idOf(1))?.length).toBe(1);
    expect(db.reported.reports.get(idOf(2))).toBeUndefined();
    expect(db.reported.checked.size).toBe(450);
  });

  it('stops at the limit, and the last batch is only as large as what is left of it', async () => {
    const db = storeWith({ count: 450 });
    const reports = reportsOf([]);
    const run = await refreshReports({
      deps: { store: db.store, reports, now: () => NOW },
      limit: 250,
      until: NOW + 1,
    });
    expect(reports.asked.map((ids) => ids.length)).toEqual([200, 50]);
    expect(run.checked).toBe(250);
  });

  it('starts no batch once the time is up', async () => {
    const db = storeWith({ count: 450 });
    const reports = reportsOf([]);
    let now = NOW;
    const clock = () => now;
    const timed: ReportSource = {
      lookup: (args) => {
        now += 10_000;
        return reports.lookup(args);
      },
    };
    const run = await refreshReports({
      deps: { store: db.store, reports: timed, now: clock },
      limit: 1000,
      until: NOW + 15_000,
    });
    expect(reports.asked.length).toBe(2);
    expect(run.checked).toBe(400);
  });

  it('asks again for a company checked more than 30 days ago, and not for one checked since', async () => {
    const db = storeWith({ count: 2 });
    db.reported.checked.set(idOf(1), NOW - 31 * DAY_MS);
    db.reported.checked.set(idOf(2), NOW - 29 * DAY_MS);
    const reports = reportsOf([]);
    await refreshReports({
      deps: { store: db.store, reports, now: () => NOW },
      limit: 10,
      until: NOW + 1,
    });
    expect(reports.asked).toEqual([[idOf(1)]]);
  });

  it('never asks about a company the register does not hold', async () => {
    const db = memoryStore({ now: () => NOW });
    db.companies.set(idOf(1), companyOf({ n: 1, source: 'none' }));
    const reports = reportsOf([]);
    const run = await refreshReports({
      deps: { store: db.store, reports, now: () => NOW },
      limit: 10,
      until: NOW + 1,
    });
    expect(reports.asked).toEqual([]);
    expect(run.checked).toBe(0);
  });

  it('logs a failed lookup, saves nothing for that batch, and stops without throwing', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const db = storeWith({ count: 3 });
    const run = await refreshReports({
      deps: { store: db.store, reports: down, now: () => NOW },
      limit: 10,
      until: NOW + 1,
    });
    expect(run).toEqual({ checked: 0, reports: 0, error: 'datastore offline' });
    expect(db.reported.saves).toEqual([]);
    expect(warn).toHaveBeenCalledExactlyOnceWith(
      'Annual reports lookup failed, left for the next run: datastore offline'
    );
  });
});

describe('a save that fails', () => {
  const quiet = () => vi.spyOn(console, 'warn').mockImplementation(() => undefined);

  it('does not stop the next batch: the first batch is saved company by company, the second whole', async () => {
    quiet();
    const failing = memoryStore({
      now: () => NOW,
      failSave: ({ ids }) => ids.length > 1 && ids[0] === idOf(1),
    });
    for (let n = 1; n <= 400; n += 1) failing.companies.set(idOf(n), companyOf({ n }));
    const reports = reportsOf([
      reportOf({ companyId: idOf(1) }),
      reportOf({ companyId: idOf(300) }),
    ]);
    const run = await refreshReports({
      deps: { store: failing.store, reports, now: () => NOW },
      limit: 1000,
      until: NOW + 1,
    });
    expect(run).toEqual({ checked: 400, reports: 2, error: null });
    expect(failing.reported.saves.filter((ids) => ids.length === 200)).toHaveLength(1);
    expect(failing.reported.saves.filter((ids) => ids.length === 1)).toHaveLength(200);
    expect(failing.reported.reports.get(idOf(1))?.length).toBe(1);
    expect(failing.reported.checked.size).toBe(400);
  });

  it('saves the other 199 when one company of a batch cannot be saved, marks that one checked, leaves its reports, and logs its id', async () => {
    const warn = quiet();
    const db = memoryStore({
      now: () => NOW,
      failSave: ({ ids }) => ids.includes(idOf(5)),
    });
    for (let n = 1; n <= 200; n += 1) db.companies.set(idOf(n), companyOf({ n }));
    db.reported.reports.set(idOf(5), [reportOf({ companyId: idOf(5), statementId: 7 })]);
    const reports = reportsOf([reportOf({ companyId: idOf(5) }), reportOf({ companyId: idOf(6) })]);
    const run = await refreshReports({
      deps: { store: db.store, reports, now: () => NOW },
      limit: 1000,
      until: NOW + 1,
    });
    expect(run).toEqual({ checked: 200, reports: 1, error: null });
    expect(db.reported.marked).toEqual([[idOf(5)]]);
    expect(db.reported.checked.size).toBe(200);
    expect(db.reported.reports.get(idOf(5))?.[0]?.statementId).toBe(7);
    expect(db.reported.reports.get(idOf(6))?.length).toBe(1);
    expect(warn.mock.calls.map((call) => String(call[0])).join('\n')).toContain(idOf(5));
    // Nothing of this batch is due again.
    expect(await db.store.countReportsDue({ checkedBefore: new Date(NOW - 30 * DAY_MS) })).toBe(0);
  });

  it('ends the pass with the error when even marking the company fails', async () => {
    quiet();
    const db = storeWith({ count: 2 });
    const store = {
      ...db.store,
      saveReports: () => Promise.reject(new Error('database offline')),
      markReportsChecked: () => Promise.reject(new Error('database offline')),
    };
    const run = await refreshReports({
      deps: { store, reports: reportsOf([]), now: () => NOW },
      limit: 10,
      until: NOW + 1,
    });
    expect(run).toEqual({ checked: 0, reports: 0, error: 'database offline' });
  });
});

describe('what is logged and answered of a failure', () => {
  it('is the cause message of a database error, not its statement with the values', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const db = storeWith({ count: 1 });
    const long = new Error(
      `Failed query: insert into "company_reports" ${'($1, $2) '.repeat(1000)}`,
      {
        cause: new Error('value out of range'),
      }
    );
    const run = await refreshReports({
      deps: {
        store: db.store,
        reports: { lookup: () => Promise.reject(long) },
        now: () => NOW,
      },
      limit: 10,
      until: NOW + 1,
    });
    expect(run.error).toBe('value out of range');
  });

  it('is cut at 300 characters when the message itself is long', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const db = storeWith({ count: 1 });
    const run = await refreshReports({
      deps: {
        store: db.store,
        reports: { lookup: () => Promise.reject(new Error('x'.repeat(5000))) },
        now: () => NOW,
      },
      limit: 10,
      until: NOW + 1,
    });
    expect(run.error).toHaveLength(300);
  });
});

describe('fillReports', () => {
  it('answers its counts, with left null and the reason, when the final count fails', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const db = storeWith({ count: 3 });
    const result = await fillReports({
      deps: {
        store: { ...db.store, countReportsDue: () => Promise.reject(new Error('count failed')) },
        reports: reportsOf([]),
        now: () => NOW,
      },
    });
    expect(result).toEqual({ checked: 3, reports: 0, left: null, error: 'count failed' });
  });

  it('checks every due company within the budget and says none is left', async () => {
    const db = storeWith({ count: 450 });
    const result = await fillReports({
      deps: { store: db.store, reports: reportsOf([]), now: () => NOW },
    });
    expect(result).toEqual({ checked: 450, reports: 0, left: 0, error: null });
  });

  it('says how many are left when the budget runs out', async () => {
    const db = storeWith({ count: 450 });
    let now = NOW;
    const slow: ReportSource = {
      lookup: () => {
        now += 150_000;
        return Promise.resolve([]);
      },
    };
    const result = await fillReports({ deps: { store: db.store, reports: slow, now: () => now } });
    expect(result).toMatchObject({ checked: 400, left: 50 });
  });
});

describe('the daily import', () => {
  it('checks reports at the end of the run and says how many companies it checked', async () => {
    const db = storeWith({ count: 3, now: () => 0 });
    const reports = reportsOf([]);
    const report = await runImport({
      days: [],
      deps: depsOf({ store: db.store, feed: feedOf({}), reports, now: () => 0 }),
    });
    expect(report.reportsChecked).toBe(3);
    expect(reports.asked).toEqual([[idOf(1), idOf(2), idOf(3)]]);
  });

  it('checks at most 1,000 companies in one run', async () => {
    const db = storeWith({ count: 1100, now: () => 0 });
    const report = await runImport({
      days: [],
      deps: depsOf({ store: db.store, feed: feedOf({}), now: () => 0 }),
    });
    expect(report.reportsChecked).toBe(1000);
    expect(report.reportsError).toBeNull();
  });

  it('leaves the reports for the next run when less than 30 s of the route is left', async () => {
    const db = storeWith({ count: 3, now: () => 0 });
    const reports = reportsOf([]);
    // The run starts at 0; everything after it happens at 280 s of the route's 300.
    let calls = 0;
    const late = () => (calls++ === 0 ? 0 : 280_000);
    const report = await runImport({
      days: [],
      deps: depsOf({ store: db.store, feed: feedOf({}), reports, now: late }),
    });
    expect(reports.asked).toEqual([]);
    expect(report.reportsChecked).toBe(0);
  });

  it('never fails when the reports lookup does', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const db = storeWith({ count: 3, now: () => 0 });
    const report = await runImport({
      days: [],
      deps: depsOf({ store: db.store, feed: feedOf({}), reports: down, now: () => 0 }),
    });
    expect(report).toEqual({
      days: [],
      healed: 0,
      reportsChecked: 0,
      reportsError: 'datastore offline',
    });
  });
});
