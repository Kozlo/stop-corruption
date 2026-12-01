import { afterEach, describe, expect, it, vi } from 'vitest';
import { feedUrl, iubFeed } from '@/services/iub-feed';

const respond = ({ body, init }: { body: string | null; init: ResponseInit }) =>
  Promise.resolve(new Response(body, init));

const stubFetch = (answer: () => Promise<Response>) => {
  const fetchMock = vi.fn<typeof fetch>(() => answer());
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
};

afterEach(() => vi.unstubAllGlobals());

describe('feedUrl', () => {
  it('is the day file of that day', () => {
    expect(feedUrl({ day: '2026-11-30' })).toBe(
      'https://open.iub.gov.lv/data/notice/2026/11/30-11-2026.json'
    );
  });
});

describe('fetchDay', () => {
  const json = { 'content-type': 'application/json', etag: '"abc"' };

  it('returns the notices and the ETag of a JSON file', async () => {
    stubFetch(() =>
      respond({ body: '[{"identifier":"x"}]', init: { status: 200, headers: json } })
    );
    expect(await iubFeed.fetchDay({ day: '2026-11-30', etag: null })).toEqual({
      kind: 'notices',
      notices: [{ identifier: 'x' }],
      etag: '"abc"',
    });
  });

  it('sends the stored ETag as If-None-Match, and none when there is none', async () => {
    const withTag = stubFetch(() => respond({ body: '[]', init: { status: 200, headers: json } }));
    await iubFeed.fetchDay({ day: '2026-11-30', etag: '"old"' });
    expect(withTag.mock.calls[0]?.[1]?.headers).toEqual({ 'If-None-Match': '"old"' });
    const without = stubFetch(() => respond({ body: '[]', init: { status: 200, headers: json } }));
    await iubFeed.fetchDay({ day: '2026-11-30', etag: null });
    expect(without.mock.calls[0]?.[1]?.headers).toEqual({});
  });

  it('reads 304 as unchanged', async () => {
    stubFetch(() => Promise.resolve(new Response(null, { status: 304 })));
    expect(await iubFeed.fetchDay({ day: '2026-11-30', etag: '"old"' })).toEqual({
      kind: 'unchanged',
    });
  });

  it('reads a day with no file as missing: HTTP 200 with an HTML page', async () => {
    stubFetch(() =>
      respond({
        body: '<html>Atvērtie dati</html>',
        init: {
          status: 200,
          headers: { 'content-type': 'text/html' },
        },
      })
    );
    expect(await iubFeed.fetchDay({ day: '2026-12-01', etag: null })).toEqual({ kind: 'missing' });
  });

  it('reads a 404, and JSON that is not a list, as missing', async () => {
    stubFetch(() => respond({ body: 'nope', init: { status: 404 } }));
    expect(await iubFeed.fetchDay({ day: '2026-12-01', etag: null })).toEqual({ kind: 'missing' });
    stubFetch(() => respond({ body: '{"a":1}', init: { status: 200, headers: json } }));
    expect(await iubFeed.fetchDay({ day: '2026-12-01', etag: null })).toEqual({ kind: 'missing' });
  });

  it('throws on a server error and on a cut-off JSON body, so the day is recorded as failed', async () => {
    stubFetch(() => respond({ body: 'oops', init: { status: 503 } }));
    await expect(iubFeed.fetchDay({ day: '2026-12-01', etag: null })).rejects.toThrow('HTTP 503');
    stubFetch(() => respond({ body: '[{"a":', init: { status: 200, headers: json } }));
    await expect(iubFeed.fetchDay({ day: '2026-12-01', etag: null })).rejects.toThrow();
  });
});
