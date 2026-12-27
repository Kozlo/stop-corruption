import { beforeEach, describe, expect, it, vi } from 'vitest';
import { GET, HEAD } from '@/app/api/awards/feed/route';
import { makeAwardRow } from '@/test-support/award-row';

const getAwardRows = vi.hoisted(() => vi.fn());

vi.mock('@/services/awards-export', () => ({ getAwardRows }));
vi.mock('@/lib/env', () => ({ env: { SITE_URL: 'https://example.test' } }));

const request = (search: string) => new Request(`https://example.test/api/awards/feed${search}`);

beforeEach(() => {
  getAwardRows.mockReset().mockResolvedValue([makeAwardRow({})]);
});

describe('GET /api/awards/feed', () => {
  it('answers the feed, kept by the reader and by the CDN for its own times', async () => {
    const response = await GET(request('?single=1&lang=en'));
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toBe('application/atom+xml; charset=utf-8');
    expect(response.headers.get('cache-control')).toBe('public, max-age=900');
    expect(response.headers.get('vercel-cdn-cache-control')).toBe(
      's-maxage=300, stale-while-revalidate=300'
    );
    expect(response.headers.get('vercel-cache-tag')).toBe('awards');
    expect(await response.text()).toContain(
      'https://example.test/api/awards/feed?single=1&amp;lang=en'
    );
  });

  it('sends an address with an order to the one feed of its filters, reading no rows', async () => {
    const response = await GET(request('?single=1&sort=price&lang=en'));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('/api/awards/feed?single=1&lang=en');
    expect(getAwardRows).not.toHaveBeenCalled();
  });
});

describe('HEAD /api/awards/feed', () => {
  it('answers the headers of GET with no body, reading no rows', async () => {
    const head = await HEAD(request('?single=1&lang=en'));
    expect(getAwardRows).not.toHaveBeenCalled();
    expect(head.status).toBe(200);
    expect(head.body).toBeNull();
    const get = await GET(request('?single=1&lang=en'));
    expect([...head.headers]).toEqual([...get.headers]);
  });
});
