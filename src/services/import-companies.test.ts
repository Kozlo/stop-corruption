import { describe, expect, it, vi } from 'vitest';
import { importDay, runImport } from '@/services/import';
import { depsOf, feedOf, memoryStore, notices, registerOf } from '@/test-support/import-fakes';
import { readDayFile } from '@/test-support/iub-fixtures';
import type { Register, RegisterEntry } from '@/types/import';
import { extractDay } from '@/utils/extract-awards';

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

  it('never fails the import when the register is down', async () => {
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

  it('tries again in the next run, even when its feed answers 304', async () => {
    const db = memoryStore();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const down: Register = { lookup: () => Promise.reject(new Error('register offline')) };
    const first = feedOf({ '2023-12-25': notices({ name: '25-12-2023' }) });
    await runImport({
      days: ['2023-12-25'],
      deps: depsOf({ store: db.store, feed: first, register: down }),
    });
    warn.mockRestore();
    expect(db.companies.size).toBe(0);

    const entry: RegisterEntry = {
      companyId: '40003236001',
      registered: '1991-01-01',
      terminated: null,
      closed: null,
    };
    const register = registerOf([entry]);
    const again = feedOf({ '2023-12-25': { kind: 'unchanged' } });
    const run = await runImport({
      days: ['2023-12-25'],
      deps: depsOf({ store: db.store, feed: again, register }),
    });
    expect(run.days[0]?.status).toBe('unchanged');
    expect(run.healed).toBeGreaterThan(0);
    expect(db.companies.get('40003236001')).toMatchObject({ source: 'datastore' });
    expect(db.companies.get('40003277955')).toMatchObject({ source: 'none' });
  });

  it('asks again about an id the register did not hold a week ago, and finds a young company', async () => {
    const db = memoryStore();
    const feed = feedOf({ '2023-12-25': { kind: 'unchanged' } });
    await db.store.saveDay({
      record: {
        day: '2023-12-25',
        status: 'imported',
        notices: 1,
        rows: 1,
        etag: null,
        error: null,
      },
      awards: extractDay({ notices: readDayFile({ name: '25-12-2023' }), day: '2023-12-25' })
        .awards,
      replacements: [],
    });
    await db.store.saveCompanies({
      companies: [
        {
          companyId: '40003236001',
          registered: null,
          closed: null,
          terminated: null,
          source: 'none',
        },
      ],
    });
    db.stale.add('40003236001');
    const entry: RegisterEntry = {
      companyId: '40003236001',
      registered: '2023-12-01',
      terminated: null,
      closed: null,
    };
    await runImport({
      days: [],
      deps: depsOf({ store: db.store, feed, register: registerOf([entry]) }),
    });
    expect(db.companies.get('40003236001')).toMatchObject({
      source: 'datastore',
      registered: '2023-12-01',
    });
  });

  it('leaves the end-of-run lookups to the next run when too little time is left', async () => {
    const db = memoryStore();
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const asked: string[][] = [];
    const register: Register = {
      lookup: ({ ids }) => {
        asked.push(ids);
        return Promise.reject(new Error('register offline'));
      },
    };
    const feed = feedOf({ '2023-12-25': notices({ name: '25-12-2023' }) });
    const times = [0, 0, 280_000];
    const now = () => times.shift() ?? 280_000;
    const run = await runImport({
      days: ['2023-12-25'],
      deps: depsOf({ store: db.store, feed, register, now }),
    });
    warn.mockRestore();
    expect(run.healed).toBe(0);
    expect(asked.length).toBe(1);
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
