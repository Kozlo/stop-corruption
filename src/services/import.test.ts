import { describe, expect, it } from 'vitest';
import { depsOf, feedOf, memoryStore, notices } from '@/test-support/import-fakes';
import { readDayFile } from '@/test-support/iub-fixtures';
import { importDay, runImport } from '@/services/import';

// v1 and its correction v2 are in 05-05-2025; v3, which corrects v2, in 10-01-2026.
const V1 = 'a15a2e39-f3be-4a57-9872-f30875493f9e';
const V2 = '0cc48dbd-4b1a-45d3-9596-f5cc915e9e1a';
const V3 = '8a58bcb1-5a43-448c-9743-c1dc4809d128';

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

  it('sends no ETag when forced, and writes the day again with the new one', async () => {
    const db = memoryStore();
    const first = feedOf({ '2025-12-28': notices({ name: '28-12-2025', etag: '"abc"' }) });
    await importDay({ day: '2025-12-28', deps: depsOf({ store: db.store, feed: first }) });
    const writesBefore = db.writes.saveDay;

    const again = feedOf({ '2025-12-28': notices({ name: '28-12-2025', etag: '"def"' }) });
    const reports = await runImport({
      days: ['2025-12-28'],
      deps: depsOf({ store: db.store, feed: again }),
      force: true,
    });
    expect(again.etags).toEqual([null]);
    expect(reports.days.map((r) => r.status)).toEqual(['imported']);
    expect(db.writes.saveDay).toBe(writesBefore + 1);
    expect(db.days.get('2025-12-28')?.etag).toBe('"def"');
  });

  it('sends the stored ETag when force is false', async () => {
    const db = memoryStore();
    const first = feedOf({ '2025-12-28': notices({ name: '28-12-2025', etag: '"abc"' }) });
    await importDay({ day: '2025-12-28', deps: depsOf({ store: db.store, feed: first }) });
    const again = feedOf({ '2025-12-28': { kind: 'unchanged' } });
    await runImport({
      days: ['2025-12-28'],
      deps: depsOf({ store: db.store, feed: again }),
      force: false,
    });
    expect(again.etags).toEqual(['"abc"']);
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
    expect(reports.days.map((r) => r.status)).toEqual(['failed', 'imported']);
    expect(reports.days[0]?.error).toBe('feed offline');
    expect(db.days.get('2025-12-27')).toMatchObject({ status: 'failed', error: 'feed offline' });
  });

  it('skips a notice that cannot be read, counts it in the day, and imports the rest', async () => {
    const db = memoryStore();
    const bad = { noticeType: 'pil-award', identifier: 'not-a-uuid' };
    const good = readDayFile({ name: '28-12-2025' });
    const feed = feedOf({
      '2025-12-28': { kind: 'notices', notices: [bad, ...good], etag: null },
    });
    const report = await importDay({ day: '2025-12-28', deps: depsOf({ store: db.store, feed }) });
    expect(report).toMatchObject({ status: 'imported', notices: 3, rows: 6 });
    expect(report.error).toMatch(/^1 notice\(s\) skipped.*notice 0 of 2025-12-28/);
    expect(db.days.get('2025-12-28')?.error).toBe(report.error);
  });

  it('skips the days after the time budget, for the next run', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2025-12-27': { kind: 'missing' }, '2025-12-28': { kind: 'missing' } });
    const times = [0, 0, 210_000];
    const now = () => times.shift() ?? 210_000;
    const reports = await runImport({
      days: ['2025-12-27', '2025-12-28'],
      deps: depsOf({ store: db.store, feed, now }),
    });
    expect(reports.days.map((r) => r.status)).toEqual(['missing', 'skipped']);
    expect(feed.asked).toEqual(['2025-12-27']);
  });
});
