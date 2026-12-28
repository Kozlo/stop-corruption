import { createHash } from 'node:crypto';
import { expect, test } from '@playwright/test';
import { publicPages } from './pages';

// The headers as the production server sends them (`next.config.ts`, from the kit's
// `securityHeaders`), and that no page needs more than its policy allows: the browser writes
// each thing it refuses to the console as an error.

const directives = (policy: string): Map<string, string[]> =>
  new Map(
    policy.split(';').map((part) => {
      const [name = '', ...sources] = part.trim().split(/\s+/);
      return [name, sources];
    })
  );

// A page's response or a request's: both read their headers the same way.
const expectHeaders = (response: { headers(): Record<string, string> }) => {
  const headers = response.headers();
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['strict-transport-security']).toBe('max-age=63072000');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
  expect(headers['permissions-policy']).toBe(
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()'
  );
  expect(headers['cross-origin-opener-policy']).toBe('same-origin');

  const policy = directives(headers['content-security-policy'] ?? '');
  expect(policy.get('default-src')).toEqual(["'self'"]);
  // 'unsafe-inline' for Next's inline scripts (`next.config.ts`); no eval, no other origin.
  expect(policy.get('script-src')).toEqual(["'self'", "'unsafe-inline'"]);
  expect(policy.get('style-src')).toEqual(["'self'"]);
  expect(policy.get('style-src-attr')).toEqual(["'self'", "'unsafe-inline'"]);
  expect(policy.get('img-src')).toEqual(["'self'"]);
  expect(policy.get('font-src')).toEqual(["'self'"]);
  expect(policy.get('connect-src')).toEqual(["'self'"]);
  expect(policy.get('object-src')).toEqual(["'none'"]);
  expect(policy.get('base-uri')).toEqual(["'self'"]);
  expect(policy.get('form-action')).toEqual(["'self'"]);
  expect(policy.get('frame-ancestors')).toEqual(["'none'"]);
  return policy;
};

for (const { path } of publicPages()) {
  test(`${path} sends the headers, and nothing on it is refused by them`, async ({ page }) => {
    const faults: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') faults.push(message.text());
    });
    const response = await page.goto(path);
    if (!response) throw new Error(`no response for ${path}`);
    const policy = expectHeaders(response);
    // Its scripts have run: React has marked the header's buttons as its own.
    await page.waitForFunction(() =>
      [...document.querySelectorAll('header button')].some((button) =>
        Object.keys(button).some((key) => key.startsWith('__reactProps'))
      )
    );
    await page.waitForLoadState('networkidle');

    // The policy lets in one inline <style> by its hash: the design system's theme.
    const styles = await page.locator('style').allTextContents();
    const hashes = styles.map(
      (text) => `'sha256-${createHash('sha256').update(text).digest('base64')}'`
    );
    expect(policy.get('style-src-elem')).toEqual(["'self'", ...hashes]);
    expect(faults).toEqual([]);
  });
}

// Not pages, and each still gets the headers: the proxy's redirect, a not-found page under a
// language, an address outside them, the downloads, robots.txt and the sitemap.
for (const path of [
  '/',
  '/en/no-such-page',
  '/no-such-file.txt',
  '/api/awards/csv?lang=en',
  '/api/awards/feed?lang=en',
  '/robots.txt',
  '/sitemap.xml',
]) {
  test(`${path} sends the headers`, async ({ request }) => {
    expectHeaders(await request.get(path, { maxRedirects: 0 }));
  });
}

test("Next's static files send the headers", async ({ request }) => {
  const html = await (await request.get('/en')).text();
  const script = html.match(/\/_next\/static\/[^"\\]+\.js/)?.[0];
  expect(script).toBeDefined();
  expectHeaders(await request.get(script ?? ''));
});
