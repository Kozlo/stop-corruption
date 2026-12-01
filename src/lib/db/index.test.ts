import { afterEach, describe, expect, it, vi } from 'vitest';

// `getDb` creates the client on first use, and the Neon client opens nothing
// until a query runs, so no test here reaches a database.
const loadDb = async () => {
  vi.resetModules();
  return import('@/lib/db');
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getDb', () => {
  it('can be imported with no DATABASE_URL, as the build does', async () => {
    vi.stubEnv('DATABASE_URL', undefined);
    await expect(loadDb()).resolves.toHaveProperty('getDb');
  });

  it('fails on first use, naming the variable, when DATABASE_URL is not set', async () => {
    vi.stubEnv('DATABASE_URL', undefined);
    const { getDb } = await loadDb();
    expect(() => getDb()).toThrow('DATABASE_URL is not set');
  });

  it('creates the client once and gives the same one after', async () => {
    vi.stubEnv('DATABASE_URL', 'postgresql://reader@db.example.test/awards');
    const { getDb } = await loadDb();
    expect(getDb()).toBe(getDb());
  });
});
