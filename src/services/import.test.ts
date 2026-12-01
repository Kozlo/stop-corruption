import { describe, expect, it, vi } from 'vitest';
import { feedOf, memoryStore, registerOf } from '@/test-support/import-fakes';
import { readDayFile } from '@/test-support/iub-fixtures';
import { importDay, runImport } from '@/services/import';
import type {
  DayFeed,
  FeedResponse,
  ImportDeps,
  ImportStore,
  Register,
  RegisterEntry,
} from '@/types/import';

// v1 and its correction v2 are in 05-05-2025; v3, which corrects v2, in 10-01-2026.
const V1 = 'a15a2e39-f3be-4a57-9872-f30875493f9e';
const V2 = '0cc48dbd-4b1a-45d3-9596-f5cc915e9e1a';
const V3 = '8a58bcb1-5a43-448c-9743-c1dc4809d128';

const notices = ({ name, etag = '"e1"' }: { name: string; etag?: string }): FeedResponse => ({
  kind: 'notices',
  notices: readDayFile({ name }),
  etag,
});

const depsOf = ({
  store,
  feed,
  register = registerOf([]),
  now = () => 0,
}: {
  store: ImportStore;
  feed: DayFeed;
  register?: Register;
  now?: () => number;
}): ImportDeps => ({ store, feed, register, now });

describe('a correction and what it corrects', () => {
  it('marks the old notice not current when the correction arrives later', async () => {
    const db = memoryStore();
    const feed = feedOf({
      '2025-05-05': notices({ name: '05-05-2025' }),
      '2026-01-10': notices({ name: '10-01-2026' }),
    });
    await runImport({
      days: ['2025-05-05', '2026-01-10'],
      deps: depsOf({ store: db.store, feed }),
    });
    expect(db.currentOf(V1)).toEqual([false]);
    expect(db.currentOf(V2)).toEqual([false]);
    expect(db.currentOf(V3)).toEqual([true]);
  });

  it('marks the old notice not current when the correction arrived first (days out of order)', async () => {
    const db = memoryStore();
    const feed = feedOf({
      '2025-05-05': notices({ name: '05-05-2025' }),
      '2026-01-10': notices({ name: '10-01-2026' }),
    });
    await runImport({
      days: ['2026-01-10', '2025-05-05'],
      deps: depsOf({ store: db.store, feed }),
    });
    expect(db.currentOf(V1)).toEqual([false]);
    expect(db.currentOf(V2)).toEqual([false]);
    expect(db.currentOf(V3)).toEqual([true]);
  });

  it('writes the rows of an already replaced notice as not current from the start', async () => {
    const db = memoryStore();
    await db.store.saveDay({
      record: {
        day: '2026-01-10',
        status: 'imported',
        notices: 0,
        rows: 0,
        etag: null,
        error: null,
      },
      awards: [],
      replacements: [{ oldNoticeId: V1, newNoticeId: V2 }],
    });
    const feed = feedOf({ '2025-05-05': notices({ name: '05-05-2025' }) });
    await importDay({ day: '2025-05-05', deps: depsOf({ store: db.store, feed }) });
    expect(db.currentOf(V1)).toEqual([false]);
    expect(db.currentOf(V2)).toEqual([true]);
  });

  it('marks a notice replaced by another notice of the same day', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2025-05-05': notices({ name: '05-05-2025' }) });
    await importDay({ day: '2025-05-05', deps: depsOf({ store: db.store, feed }) });
    expect(db.currentOf(V1)).toEqual([false]);
    expect(db.currentOf(V2)).toEqual([true]);
  });
});

describe('reading a day again', () => {
  it('changes nothing: same rows, same replacements, same current flags', async () => {
    const db = memoryStore();
    const file = {
      '2025-05-05': notices({ name: '05-05-2025' }),
      '2026-01-10': notices({ name: '10-01-2026' }),
    };
    const deps = depsOf({ store: db.store, feed: feedOf(file) });
    await runImport({ days: ['2025-05-05', '2026-01-10'], deps });
    const before = JSON.stringify([...db.rows], null, 1);
    const linksBefore = db.links.length;
    await runImport({ days: ['2025-05-05', '2026-01-10'], deps });
    expect(JSON.stringify([...db.rows], null, 1)).toBe(before);
    expect(db.links.length).toBe(linksBefore);
  });

  it('asks with the stored ETag, and an unchanged day (304) writes nothing', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2025-12-28': notices({ name: '28-12-2025', etag: '"abc"' }) });
    await importDay({ day: '2025-12-28', deps: depsOf({ store: db.store, feed }) });
    expect(feed.etags).toEqual([null]);
    expect(db.days.get('2025-12-28')?.etag).toBe('"abc"');
    const writesBefore = db.writes.saveDay;

    const again = feedOf({ '2025-12-28': { kind: 'unchanged' } });
    const report = await importDay({
      day: '2025-12-28',
      deps: depsOf({ store: db.store, feed: again }),
    });
    expect(again.etags).toEqual(['"abc"']);
    expect(report.status).toBe('unchanged');
    expect(db.writes.saveDay).toBe(writesBefore);
  });

  it('does not send the ETag of a day that was missing or failed', async () => {
    const db = memoryStore();
    await db.store.recordDay({
      record: {
        day: '2025-12-28',
        status: 'failed',
        notices: 0,
        rows: 0,
        etag: '"old"',
        error: 'x',
      },
    });
    const feed = feedOf({ '2025-12-28': notices({ name: '28-12-2025' }) });
    await importDay({ day: '2025-12-28', deps: depsOf({ store: db.store, feed }) });
    expect(feed.etags).toEqual([null]);
  });
});

describe('what a day reports', () => {
  it('records an imported day with its counts', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2025-12-28': notices({ name: '28-12-2025' }) });
    const report = await importDay({ day: '2025-12-28', deps: depsOf({ store: db.store, feed }) });
    expect(report).toMatchObject({ day: '2025-12-28', status: 'imported', notices: 3, rows: 6 });
    expect(db.days.get('2025-12-28')).toMatchObject({
      status: 'imported',
      notices: 3,
      rows: 6,
      error: null,
    });
  });

  it('records a day with no file as missing, with no rows', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2026-05-06': { kind: 'missing' } });
    const report = await importDay({ day: '2026-05-06', deps: depsOf({ store: db.store, feed }) });
    expect(report).toMatchObject({ status: 'missing', rows: 0 });
    expect(db.days.get('2026-05-06')?.status).toBe('missing');
    expect(db.rows.size).toBe(0);
  });

  it('records a failed fetch as failed with its message, and goes on with the next day', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2025-12-28': notices({ name: '28-12-2025' }) });
    const reports = await runImport({
      days: ['2025-12-27', '2025-12-28'],
      deps: depsOf({ store: db.store, feed }),
    });
    expect(reports.map((r) => r.status)).toEqual(['failed', 'imported']);
    expect(reports[0]?.error).toBe('feed offline');
    expect(db.days.get('2025-12-27')).toMatchObject({ status: 'failed', error: 'feed offline' });
  });

  it('records a day whose notices are not shaped as documented as failed, and writes none of it', async () => {
    const db = memoryStore();
    const feed = feedOf({
      '2025-12-28': { kind: 'notices', notices: [{ noticeType: 'pil-award' }], etag: null },
    });
    const report = await importDay({ day: '2025-12-28', deps: depsOf({ store: db.store, feed }) });
    expect(report.status).toBe('failed');
    expect(db.rows.size).toBe(0);
  });

  it('skips the days after the time budget, for the next run', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2025-12-27': { kind: 'missing' }, '2025-12-28': { kind: 'missing' } });
    const times = [0, 0, 10_000_000];
    const now = () => times.shift() ?? 10_000_000;
    const reports = await runImport({
      days: ['2025-12-27', '2025-12-28'],
      deps: depsOf({ store: db.store, feed, now }),
    });
    expect(reports.map((r) => r.status)).toEqual(['missing', 'skipped']);
    expect(feed.asked).toEqual(['2025-12-27']);
  });
});

describe('the register lookup', () => {
  const entry: RegisterEntry = {
    companyId: '40003236001',
    registered: '1991-01-01',
    terminated: null,
    closed: null,
  };

  it('looks up the new winners once, stores the found and the unmatched as none', async () => {
    const db = memoryStore();
    const register = registerOf([entry]);
    const feed = feedOf({ '2023-12-25': notices({ name: '25-12-2023' }) });
    const report = await importDay({
      day: '2023-12-25',
      deps: depsOf({ store: db.store, feed, register }),
    });
    expect(register.asked.length).toBe(1);
    expect(register.asked[0]).toContain('40003236001');
    expect(register.asked[0]?.every((id) => /^\d{11}$/.test(id))).toBe(true);
    expect(db.companies.get('40003236001')).toMatchObject({
      source: 'datastore',
      registered: '1991-01-01',
    });
    expect(db.companies.get('40003277955')).toMatchObject({ source: 'none', registered: null });
    expect(report.companies).toBe(register.asked[0]?.length);
  });

  it('does not ask again for ids it already holds', async () => {
    const db = memoryStore();
    const register = registerOf([entry]);
    const feed = feedOf({ '2023-12-25': notices({ name: '25-12-2023' }) });
    const deps = depsOf({ store: db.store, feed, register });
    await importDay({ day: '2023-12-25', deps });
    await importDay({ day: '2023-12-25', deps });
    expect(register.asked.length).toBe(1);
  });

  it('never fails the import when the register is down, and tries again the next time', async () => {
    const db = memoryStore();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const down: Register = { lookup: () => Promise.reject(new Error('register offline')) };
    const feed = feedOf({ '2023-12-25': notices({ name: '25-12-2023' }) });
    const report = await importDay({
      day: '2023-12-25',
      deps: depsOf({ store: db.store, feed, register: down }),
    });
    expect(report).toMatchObject({ status: 'imported', companies: 0 });
    expect(db.rows.size).toBeGreaterThan(0);
    expect(db.companies.size).toBe(0);
    expect(warn).toHaveBeenCalledOnce();
    warn.mockRestore();
  });

  it('does not ask for a person', async () => {
    const db = memoryStore();
    const register = registerOf([]);
    const feed = feedOf({ '2024-03-31': notices({ name: '31-03-2024' }) });
    await importDay({ day: '2024-03-31', deps: depsOf({ store: db.store, feed, register }) });
    const asked = register.asked.flat();
    expect(asked.every((id) => Number(id.slice(0, 2)) >= 40)).toBe(true);
  });
});
