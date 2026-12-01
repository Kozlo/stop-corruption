import { expect, test } from '@playwright/test';

test('a page names its description, canonical address and its address in each language', async ({
  page,
  baseURL,
}) => {
  await page.goto('/lv/items');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${baseURL}/lv/items`
  );
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute(
    'href',
    `${baseURL}/en/items`
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    'href',
    `${baseURL}/en/items`
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    'Saraksts, ko filtrē, kārto un lapo ar lapas adresi.'
  );
});

test('the sitemap lists both languages of every page, and robots points to it', async ({
  request,
  baseURL,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/en', '/lv', '/en/items', '/lv/items']) {
    expect(sitemap).toContain(`<loc>${baseURL}${path}</loc>`);
  }
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
});
