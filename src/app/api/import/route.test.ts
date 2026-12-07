import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, maxDuration } from '@/app/api/import/route';

const runImport = vi.hoisted(() =>
  vi.fn((args: { days: string[] }) =>
    Promise.resolve({
      days: args.days.map((day) => ({
        day,
        status: 'imported',
        notices: 1,
        rows: 2,
        companies: 0,
      })),
      healed: 3,
    })
  )
);

vi.mock('@/services/import', () => ({ runImport }));

// `revalidateTag` needs Next's request store, which a unit test has not got.
const revalidateTag = vi.hoisted(() => vi.fn());

vi.mock('next/cache', () => ({ revalidateTag }));

const SECRET = 'a-secret-of-at-least-16-chars';

const call = ({ query = '', token }: { query?: string; token?: string }) =>
  GET(
    new Request(`https://example.com/api/import${query}`, {
      headers: token === undefined ? {} : { authorization: token },
    })
  );

beforeEach(() => {
  runImport.mockClear();
  revalidateTag.mockClear();
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-12-01T09:00:00Z'));
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe('the secret', () => {
  it('answers 401 when CRON_SECRET is not set, even for a request that sends a token', async () => {
    vi.stubEnv('CRON_SECRET', '');
    const response = await call({ token: `Bearer ${SECRET}` });
    expect(response.status).toBe(401);
    expect(runImport).not.toHaveBeenCalled();
  });

  it('answers 401 when CRON_SECRET is too short to be one, even for a request that sends it', async () => {
    vi.stubEnv('CRON_SECRET', 'short');
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect((await call({ token: 'Bearer short' })).status).toBe(401);
    warn.mockRestore();
  });

  it('answers 401 with no header, a wrong token, or a token without Bearer', async () => {
    vi.stubEnv('CRON_SECRET', SECRET);
    expect((await call({})).status).toBe(401);
    expect((await call({ token: 'Bearer another-secret-of-16-chars' })).status).toBe(401);
    expect((await call({ token: SECRET })).status).toBe(401);
    expect((await call({ token: `bearer ${SECRET}` })).status).toBe(401);
    expect(runImport).not.toHaveBeenCalled();
  });

  it('runs the import for the right token', async () => {
    vi.stubEnv('CRON_SECRET', SECRET);
    const response = await call({ token: `Bearer ${SECRET}` });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(runImport).toHaveBeenCalledOnce();
    // The pages read through cached functions tagged 'awards': the import expires them.
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith('awards', 'max');
  });

  it('expires nothing when the request is refused or its parameters are bad', async () => {
    vi.stubEnv('CRON_SECRET', SECRET);
    await call({ token: 'Bearer another-secret-of-16-chars' });
    await call({ token: `Bearer ${SECRET}`, query: '?date=nope' });
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});

describe('the days', () => {
  beforeEach(() => vi.stubEnv('CRON_SECRET', SECRET));

  it('is yesterday in Riga time and the six days before, oldest first, by default', async () => {
    await call({ token: `Bearer ${SECRET}` });
    expect(runImport).toHaveBeenCalledWith({
      days: [
        '2026-11-24',
        '2026-11-25',
        '2026-11-26',
        '2026-11-27',
        '2026-11-28',
        '2026-11-29',
        '2026-11-30',
      ],
      force: false,
    });
  });

  it('answers with each day and its counts', async () => {
    const response = await call({ token: `Bearer ${SECRET}`, query: '?date=2026-11-30' });
    expect(await response.json()).toEqual({
      days: [{ day: '2026-11-30', status: 'imported', notices: 1, rows: 2, companies: 0 }],
      healed: 3,
    });
  });

  it('takes a range', async () => {
    await call({ token: `Bearer ${SECRET}`, query: '?from=2026-11-01&to=2026-11-03' });
    expect(runImport).toHaveBeenCalledWith({
      days: ['2026-11-01', '2026-11-02', '2026-11-03'],
      force: false,
    });
  });

  it('reads every day again, whatever its file, with force=1', async () => {
    await call({ token: `Bearer ${SECRET}`, query: '?from=2026-11-01&to=2026-11-02&force=1' });
    expect(runImport).toHaveBeenCalledWith({ days: ['2026-11-01', '2026-11-02'], force: true });
  });

  it('forces nothing with any other value of force', async () => {
    for (const value of ['0', 'true', 'yes', '', '11', ' 1']) {
      runImport.mockClear();
      await call({ token: `Bearer ${SECRET}`, query: `?date=2026-11-30&force=${value}` });
      expect(runImport).toHaveBeenCalledWith({ days: ['2026-11-30'], force: false });
    }
  });

  it('answers 400, and imports nothing, for a bad parameter', async () => {
    const bad = [
      '?date=nope',
      '?from=2026-11-01',
      '?from=2026-11-05&to=2026-11-01',
      '?date=2026-12-01',
    ];
    for (const query of bad) {
      expect((await call({ token: `Bearer ${SECRET}`, query })).status).toBe(400);
    }
    expect(runImport).not.toHaveBeenCalled();
  });
});

describe('a failed day', () => {
  const runWith = (statuses: string[]) =>
    runImport.mockResolvedValueOnce({
      days: statuses.map((status, i) => ({
        day: `2026-11-0${i + 1}`,
        status,
        notices: 0,
        rows: 0,
        companies: 0,
        ...(status === 'failed' ? { error: 'feed offline' } : {}),
      })),
      healed: 0,
    });

  it('answers 500 with the same body, and logs each failed day', async () => {
    vi.stubEnv('CRON_SECRET', SECRET);
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    runWith(['imported', 'failed', 'failed']);
    const response = await call({ token: `Bearer ${SECRET}` });
    expect(response.status).toBe(500);
    expect((await response.json()).days.map((d: { status: string }) => d.status)).toEqual([
      'imported',
      'failed',
      'failed',
    ]);
    expect(error.mock.calls.map((c) => c[0])).toEqual([
      'Import of 2026-11-02 failed: feed offline',
      'Import of 2026-11-03 failed: feed offline',
    ]);
    // Days before the failed one may have been written.
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith('awards', 'max');
    error.mockRestore();
  });

  it('expires the awards even when the import throws after days were written, and still throws', async () => {
    vi.stubEnv('CRON_SECRET', SECRET);
    runImport.mockRejectedValueOnce(new Error('killed while healing companies'));
    await expect(call({ token: `Bearer ${SECRET}` })).rejects.toThrow('killed while healing');
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith('awards', 'max');
  });

  it.each([['missing'], ['unchanged'], ['skipped'], ['imported']])(
    'answers 200 for %s',
    async (status) => {
      vi.stubEnv('CRON_SECRET', SECRET);
      const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
      runWith([status]);
      expect((await call({ token: `Bearer ${SECRET}` })).status).toBe(200);
      expect(error).not.toHaveBeenCalled();
      error.mockRestore();
    }
  );
});

describe('the route', () => {
  it('has the five minutes the days need', () => {
    expect(maxDuration).toBe(300);
  });
});
