import { expect, test } from '@playwright/test';
import { blockScripts, waitForHydration } from './hydration';

// The home page's one search field: a company or a buyer, looked for in both names of the list.

test('a name typed on the home page opens the list with the contracts of that buyer or company', async ({
  page,
}) => {
  await page.goto('/lv');
  await page.getByRole('searchbox', { name: 'Atrodiet uzņēmumu vai pasūtītāju' }).fill('rigas');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/lv\/contracts\?name=rigas$/);
  // Both are buyers: "Rīgas dome" and "Rīgas ūdens".
  await expect(page.getByRole('rowheader')).toHaveCount(2);

  // The list shows what is searched for, and it can be changed there: now a winner.
  await waitForHydration(page);
  const field = page.getByRole('searchbox', { name: 'Uzņēmums vai pasūtītājs' });
  await expect(field).toHaveValue('rigas');
  await field.fill('SIA "ROYAL BŪVE"');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\?name=SIA/);
  await expect(page.getByRole('rowheader')).toHaveCount(1);
  await expect(page.getByRole('rowheader')).toContainText('ROYAL BŪVE');

  await page.getByRole('link', { name: 'Notīrīt' }).click();
  await expect(page).toHaveURL(/\/lv\/contracts$/);
  await expect(field).toHaveCount(0);
});

test('the search works before the script has loaded, and a search for nothing opens the whole list', async ({
  page,
}) => {
  await blockScripts(page);
  await page.goto('/en');
  await page.getByRole('searchbox', { name: 'Find a company or a buyer' }).fill('royal');
  await page.getByRole('search').getByRole('button', { name: 'Search' }).click();
  await expect(page).toHaveURL(/\/en\/contracts\?name=royal$/);
  await expect(page.getByText('1 contract', { exact: true })).toBeVisible();

  await page.goto('/en');
  await page.getByRole('search').getByRole('button', { name: 'Search' }).click();
  await expect(page.getByText('71 contracts')).toBeVisible();
});

test('at 390 pixels the search fits the page, with no sideways scroll', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  for (const path of ['/lv', '/en', '/ru']) {
    await page.goto(path);
    const button = await page.getByRole('search').getByRole('button').boundingBox();
    if (button === null) throw new Error(`no search button on ${path}`);
    expect(button.x + button.width).toBeLessThanOrEqual(390 - 16);
  }
  await context.close();
});
