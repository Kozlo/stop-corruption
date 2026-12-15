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
    `${baseURL}/lv`
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /^Visi publisko iepirkumu līgumu piešķīrumi Latvijā/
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
  expect(robots).toContain('Disallow: /*?*winnerId=');
  expect(robots).toContain('Disallow: /*?*authorityId=');
});

test("the list of one winner or one buyer has the list's own title and canonical address, and is not in the sitemap", async ({
  page,
  request,
  baseURL,
}) => {
  await page.goto('/en?winnerId=44103077246');
  await expect(page).toHaveTitle('Awarded contracts | Anti-Corruption Database');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${baseURL}/en`);

  await page.goto('/lv?authorityId=40001000037');
  await expect(page).toHaveTitle('Piešķirtie līgumi | Pretkorupcijas datubāze');

  const sitemap = await (await request.get('/sitemap.xml')).text();
  expect(sitemap).not.toContain('winnerId');
  expect(sitemap).not.toContain('authorityId');
});
