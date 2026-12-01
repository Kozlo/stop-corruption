import { expect, test } from '@playwright/test';

test('the list names its description, canonical address and its address in each language', async ({
  page,
  baseURL,
}) => {
  await page.goto('/lv');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${baseURL}/lv`);
  await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
    'href',
    `${baseURL}/ru`
  );
  await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute(
    'href',
    `${baseURL}/en`
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^Publiskie iepirkumi, kuros piešķirtas/
  );
  await expect(page).toHaveTitle('Piešķirtie līgumi | Pretkorupcijas datubāze');
});

test('the sitemap lists every language of the list, and robots points to it', async ({
  request,
  baseURL,
}) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of ['/en', '/lv', '/ru']) {
    expect(sitemap).toContain(`<loc>${baseURL}${path}</loc>`);
  }
  expect(sitemap).not.toContain('/items');
  const robots = await (await request.get('/robots.txt')).text();
  expect(robots).toContain(`Sitemap: ${baseURL}/sitemap.xml`);
});
