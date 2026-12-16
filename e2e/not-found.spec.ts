import { expect, test } from '@playwright/test';

test('an unknown path under a locale shows the not-found page in that locale, with a working way home', async ({
  page,
}) => {
  const response = await page.goto('/lv/nothing-here');
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lapa nav atrasta');

  // The list's link in the header is not marked as the current page here.
  await expect(page.getByRole('banner').getByRole('link', { name: 'Līgumi' })).not.toHaveAttribute(
    'aria-current'
  );

  await page.getByRole('link', { name: 'Uz līgumu sarakstu' }).click();
  await expect(page).toHaveURL(/\/lv\/contracts$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piešķirtie līgumi');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Līgumi' })).toHaveAttribute(
    'aria-current',
    'page'
  );
});

test('an unknown locale is a 404, with no redirect on the way', async ({ page }) => {
  // A dot in the path keeps the proxy out of it, and `next.config.ts` rewrites a first segment
  // that is no language to `src/app/unknown-address`, which answers. In a browser, as a visitor
  // gets it: Chrome replaces an error answer with no body by its own page, and `goto` then fails.
  const response = await page.goto('/xx/page.html');
  expect(response?.request().redirectedFrom()).toBeNull();
  expect(response?.status()).toBe(404);
  await expect(page.locator('body')).toHaveText('Not found');
});

// Under Cache Components a `notFound()` called after the shell has been sent answers 200
// (docs: file-conventions/loading, "Status codes"). Every address that must be a 404 is asked
// here over plain HTTP, with no script run, and its status read from the response itself.
// The routes that call `notFound()`: `[locale]/[...rest]/page.tsx` (an unknown path under a
// language) and the locale layout (a language that is not listed). This app has no page
// for one award or one company, so no other page answers 404.
const MUST_BE_404 = [
  '/lv/nothing-here',
  '/en/nothing-here',
  '/ru/nothing-here',
  '/en/a/b/c',
  '/en/data/extra',
  '/xx/page.html',
  '/xx/y/page.html',
  '/lv/page.html',
  '/lv/image.png',
  '/page.html',
];

for (const path of MUST_BE_404) {
  test(`${path} answers 404 as the response status, not 200 with a not-found page in it`, async ({
    request,
  }) => {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status()).toBe(404);
  });
}

test('an unknown path with no language gets a language, then a 404 status', async ({ request }) => {
  const redirect = await request.get('/nothing-here', { maxRedirects: 0 });
  expect(redirect.status()).toBe(307);
  const followed = await request.get('/nothing-here');
  expect(followed.url()).toMatch(/\/lv\/nothing-here$/);
  expect(followed.status()).toBe(404);
});

test('a page that exists still answers 200, with its query and an unreadable one', async ({
  request,
}) => {
  for (const path of [
    '/lv',
    '/en',
    '/ru',
    '/en/contracts',
    '/en/contracts?page=abc',
    '/en/contracts?sort=nonsense&from=2025-02-30',
  ]) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(200);
  }
});
