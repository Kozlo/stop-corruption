import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, HEAD } from '@/app/api/awards/csv/route';
import { makeAwardRow } from '@/test-support/award-row';

const getAwardRows = vi.hoisted(() => vi.fn());

vi.mock('@/services/awards-export', () => ({ getAwardRows }));

const request = (search: string) => new Request(`https://example.test/api/awards/csv${search}`);

beforeEach(() => {
  getAwardRows.mockReset().mockResolvedValue([makeAwardRow({})]);
});

describe('GET /api/awards/csv', () => {
  it('answers the file, kept by the browser and by the CDN for its own times', async () => {
    const response = await GET(request('?repeat=1&lang=en'));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-disposition')).toBe(
      'attachment; filename="contracts-repeat.csv"'
    );
    expect(response.headers.get('cache-control')).toBe('public, max-age=300');
    expect(response.headers.get('vercel-cdn-cache-control')).toBe(
      's-maxage=300, stale-while-revalidate=300'
    );
    // The tag the daily import expires, so the CDN's copies follow the import too.
    expect(response.headers.get('vercel-cache-tag')).toBe('awards');
    expect((await response.text()).trimEnd().split('\r\n')).toHaveLength(2);
  });

  it('writes the code of what was bought and its name in the language', async () => {
    getAwardRows.mockResolvedValue([makeAwardRow({ cpv: '45233120-6' })]);
    const last = async (lang: string) =>
      (await (await GET(request(`?lang=${lang}`))).text()).trimEnd().split(',').slice(-3, -1);
    expect(await last('en')).toEqual(['45233120-6', 'Road construction works']);
    expect((await last('lv'))[1]).toMatch(/ceļu/i);
    // Russian has the names of the groups: the nearest one above the code.
    expect((await last('ru')).join()).toContain('Строительство зданий и инженерных сооружений');
  });

  it('sends another spelling of the address to the canonical one, reading no rows', async () => {
    const response = await GET(request('?zz=1&repeat=1'));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('/api/awards/csv?repeat=1&lang=lv');
    expect(response.headers.get('vercel-cdn-cache-control')).toBeNull();
    expect(getAwardRows).not.toHaveBeenCalled();
  });

  it('gives no answer of its own, so no headers to keep it by, when the rows cannot be read', async () => {
    getAwardRows.mockRejectedValue(new Error('no database'));
    await expect(GET(request('?lang=lv'))).rejects.toThrow('no database');
  });
});

describe('HEAD /api/awards/csv', () => {
  it('answers the headers of GET with no body, reading no rows', async () => {
    const head = await HEAD(request('?repeat=1&lang=en'));
    expect(getAwardRows).not.toHaveBeenCalled();
    expect(head.status).toBe(200);
    expect(head.body).toBeNull();
    const get = await GET(request('?repeat=1&lang=en'));
    expect([...head.headers]).toEqual([...get.headers]);
  });

  it('redirects as GET does', async () => {
    const head = await HEAD(request('?page=3&lang=en'));
    expect(head.status).toBe(307);
    expect(head.headers.get('location')).toBe('/api/awards/csv?lang=en');
  });
});
