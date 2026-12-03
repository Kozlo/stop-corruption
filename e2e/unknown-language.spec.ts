import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { FIXTURE_TEXT, FIXTURE_URL_PATH } from './public-fixture.mjs';

// A path whose first segment is not a language, with a dot in it, skips the proxy. Rendered by
// the server, it used to be kept in Next's cache on disk and in memory, one entry for each
// address anyone cared to ask for. `next.config.ts` now rewrites such a path to one fixed
// address that answers 404, so every one of them shares one entry. A file of `public/` is
// served before the rewrite is looked at, and a path without a dot gets its language from the
// proxy.
const DIST = join(process.cwd(), process.env.NEXT_DIST_DIR ?? '.next');
const SERVER_FILES = join(DIST, 'server');

const allFiles = (directory: string): string[] =>
  !existsSync(directory)
    ? []
    : readdirSync(directory).flatMap((entry) => {
        const path = join(directory, entry);
        return statSync(path).isDirectory() ? allFiles(path) : [path];
      });

// Next keeps a rendered page under the route and the value of its first segment (on disk:
// `server/route-cache/APP_PAGE/<hash>/$/<first segment>/[...rest]`; the rest of the path is not part
// of the key). So a first segment that anyone can vary is what grows the server, and the shapes
// below are the ones whose first segment is a language in other letter case, `api`, `_next`, or
// anything else with a dot somewhere in the path.
const SHAPES: Record<string, (stamp: string) => string> = {
  'a first segment that is no language, a dot in the rest': (s) => `/g${s}.b/x`,
  'a first segment with a dot': (s) => `/u${s}.b`,
  'a file name': (s) => `/v${s}.png`,
  '/api/<name>': (s) => `/api/g${s}`,
  '/api/<name>.x': (s) => `/api/g${s}.x`,
  '/api/<name>/<name>': (s) => `/api/a${s}/b${s}`,
  '/api with a query': (s) => `/api?q=${s}`,
  '/API/<name>.x (other case)': (s) => `/API/g${s}.x`,
  '/EN/<name>.x (language in capitals)': (s) => `/EN/g${s}.x`,
  '/Lv/<name>.x (language in mixed case)': (s) => `/Lv/g${s}.x`,
  '/_next/<name>.x': (s) => `/_next/g${s}.x`,
  '/_NEXT/<name>.x (other case)': (s) => `/_NEXT/g${s}.x`,
  '/en/<name>.x (a language, a dot)': (s) => `/en/g${s}.x`,
};

test('a file in a subfolder of public/ is served as it is', async ({ request }) => {
  const response = await request.get(FIXTURE_URL_PATH, { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  expect(await response.text()).toBe(FIXTURE_TEXT);
});

for (const [name, make] of Object.entries(SHAPES)) {
  test(`${name}: 20 distinct addresses answer 404 and leave no file on the server`, async ({
    request,
  }) => {
    // One address first, so whatever the shared answer keeps is already there.
    await request.get(make(`warmup${Date.now()}`), { maxRedirects: 0 });
    const before = new Set(allFiles(SERVER_FILES));
    // Its own for each test: the tests start in the same millisecond.
    const stamp = `${Date.now()}${Math.random().toString(36).slice(2, 8)}`;
    for (let index = 0; index < 20; index += 1) {
      const path = make(`${stamp}${index}`);
      const response = await request.get(path, { maxRedirects: 0 });
      expect(response.status(), path).toBe(404);
    }
    // Only what names one of these addresses: the tests of this file run side by side, and the
    // shared entry of another shape may be written meanwhile.
    // This measures only the three shapes whose FIRST segment carries the stamp (`/g<s>.b/x`,
    // `/u<s>.b`, `/v<s>.png`): Next keys a rendered page by the route and the first segment,
    // so without the rewrite those write files per address and fail here. For the shapes whose
    // first segment is fixed (`/api/...`, `/api?q=`, `/EN/...`, `/Lv/...`, `/API/...`,
    // `/_next/...`, `/_NEXT/...`, `/en/...`) a file a request wrote would not name the stamp,
    // so this filter cannot fail there: +0 is not a measurement. Next keeps one entry for each
    // such first segment, not one per address (the factory starter measured 20 and then 400
    // addresses), so what they cost is bounded by the number of first segments.
    const added = allFiles(SERVER_FILES).filter(
      (path) => !before.has(path) && path.includes(stamp)
    );
    expect(added).toEqual([]);
  });
}

test('the shared 404 answers 404 to every method', async ({ request }) => {
  const path = `/x${Date.now()}.b/y`;
  const get = await request.get(path, { maxRedirects: 0 });
  expect(get.status()).toBe(404);
  for (const method of ['post', 'put', 'patch', 'delete'] as const) {
    const response = await request[method](path, { maxRedirects: 0 });
    expect(response.status(), method).toBe(404);
  }
});

test('the daily import, under /api, is not taken by the rewrite: it answers for itself', async ({
  request,
}) => {
  // 401 from the route's own secret check (no secret is set in these runs): not the shared 404.
  const response = await request.get('/api/import', { maxRedirects: 0 });
  expect(response.status()).toBe(401);
  expect(await response.json()).toEqual({ error: 'Unauthorized' });
  expect(response.headers()['cache-control']).toBe('no-store');
});

test('a path without a dot still gets its language from the proxy', async ({ request }) => {
  const response = await request.get('/somewhere', { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()['location']).toContain('/lv/somewhere');
});
