import { expect, test } from '@playwright/test';

test('the page that says how to read the data is in each language, with its own title and one h1', async ({
  page,
}) => {
  await page.goto('/lv/about');
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Kā lasīt šos datus');
  await expect(page).toHaveTitle('Kā lasīt šos datus | Pretkorupcija');
  await expect(page.getByRole('heading', { level: 2, name: 'Atzīmes' })).toBeVisible();
  // Each mark shows its badge as the table draws it; the long text is folded under "Sīkāk".
  await expect(page.getByText('līgums 2,0×', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Sīkāk' }).nth(1).click();
  await expect(page.getByText('“bez apgrozījuma”', { exact: false })).toBeVisible();
  await page.goto('/en/about');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('How to read this data');
  await expect(page.getByText('contract 2.0×', { exact: true })).toBeVisible();
  await page.goto('/ru/about');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Как читать эти данные');
});

test('the list, the header and the footer link to it, and its canonical address is its own', async ({
  page,
  baseURL,
}) => {
  await page.goto('/lv/contracts');
  await page.getByRole('link', { name: 'Par datiem' }).first().click();
  await expect(page).toHaveURL(/\/lv\/about$/);
  await page.reload();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    `${baseURL}/lv/about`
  );
  await expect(page.locator('link[rel="alternate"][hreflang="ru"]')).toHaveAttribute(
    'href',
    `${baseURL}/ru/about`
  );
  await expect(page.getByRole('banner').getByRole('link', { name: 'Par datiem' })).toHaveAttribute(
    'aria-current',
    'page'
  );
  await expect(
    page.getByRole('contentinfo').getByRole('link', { name: 'Par datiem' })
  ).toHaveAttribute('href', '/lv/about');
  await page.getByRole('banner').getByRole('link', { name: 'Līgumi' }).click();
  await expect(page).toHaveURL(/\/lv\/contracts$/);
});

test('the footer’s "Kontakti" leads to the address to write to', async ({ page }) => {
  await page.goto('/lv');
  await page.getByRole('contentinfo').getByRole('link', { name: 'Kontakti' }).click();
  await expect(page).toHaveURL(/\/lv\/about#contact$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Kontakti' })).toBeInViewport();
  await expect(page.getByRole('link', { name: /^E-pasts: / })).toHaveAttribute('href', /^mailto:/);
});

test('the sitemap lists the page in every language', async ({ request, baseURL }) => {
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const locale of ['en', 'lv', 'ru']) {
    expect(sitemap).toContain(`<loc>${baseURL}/${locale}/about</loc>`);
  }
});

test('at 1280 pixels in Latvian the header stays on one row and the page does not scroll sideways', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  for (const path of ['/lv', '/lv/about']) {
    await page.goto(path);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const banner = await page.getByRole('banner').boundingBox();
    expect(banner?.height ?? 999).toBeLessThan(90);
    const wide = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(wide).toBe(false);
  }
  await context.close();
});

test('at 390 pixels the page does not scroll sideways', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/lv/about');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  const wide = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(wide).toBe(false);
  await context.close();
});
