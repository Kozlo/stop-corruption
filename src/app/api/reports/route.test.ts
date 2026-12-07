import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/reports/route';

const fillReports = vi.hoisted(() =>
  vi.fn(() =>
    Promise.resolve({
      checked: 400,
      reports: 1500,
      left: 50 as number | null,
      error: null as string | null,
    })
  )
);

vi.mock('@/services/company-reports', () => ({ fillReports }));

// `revalidateTag` needs Next's request store, which a unit test has not got.
const revalidateTag = vi.hoisted(() => vi.fn());

vi.mock('next/cache', () => ({ revalidateTag }));

const SECRET = 'a-secret-of-at-least-16-chars';

const call = ({ token }: { token?: string }) =>
  GET(
    new Request('https://example.com/api/reports', {
      headers: token === undefined ? {} : { authorization: token },
    })
  );

beforeEach(() => {
  fillReports.mockClear();
  revalidateTag.mockClear();
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('the secret', () => {
  it('answers 401, and reads nothing, without CRON_SECRET, with no header or a wrong token', async () => {
    vi.stubEnv('CRON_SECRET', '');
    expect((await call({ token: `Bearer ${SECRET}` })).status).toBe(401);
    vi.stubEnv('CRON_SECRET', SECRET);
    expect((await call({})).status).toBe(401);
    expect((await call({ token: 'Bearer another-secret-of-16-chars' })).status).toBe(401);
    expect((await call({ token: SECRET })).status).toBe(401);
    expect(fillReports).not.toHaveBeenCalled();
    expect(revalidateTag).not.toHaveBeenCalled();
  });
});

describe('the fill', () => {
  beforeEach(() => vi.stubEnv('CRON_SECRET', SECRET));

  it('answers what it checked and how many are left, not to be cached, and expires the awards', async () => {
    const response = await call({ token: `Bearer ${SECRET}` });
    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({ checked: 400, reports: 1500, left: 50 });
    expect(fillReports).toHaveBeenCalledOnce();
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith('awards', 'max');
  });

  it('answers 500 with the reason when a lookup failed, and still says what was saved', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fillReports.mockResolvedValueOnce({ checked: 200, reports: 900, left: 250, error: 'HTTP 502' });
    const response = await call({ token: `Bearer ${SECRET}` });
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      checked: 200,
      reports: 900,
      left: 250,
      error: 'HTTP 502',
    });
    expect(error).toHaveBeenCalledExactlyOnceWith('Annual reports fill stopped: HTTP 502');
  });

  it('answers null for what is left when the count failed, with the counts and the reason', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    fillReports.mockResolvedValueOnce({ checked: 200, reports: 900, left: null, error: 'count' });
    const response = await call({ token: `Bearer ${SECRET}` });
    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({
      checked: 200,
      reports: 900,
      left: null,
      error: 'count',
    });
  });

  it('expires the awards even when the fill throws, and still throws', async () => {
    fillReports.mockRejectedValueOnce(new Error('database offline'));
    await expect(call({ token: `Bearer ${SECRET}` })).rejects.toThrow('database offline');
    expect(revalidateTag).toHaveBeenCalledExactlyOnceWith('awards', 'max');
  });
});
