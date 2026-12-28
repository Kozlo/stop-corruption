import { expect, test } from '@playwright/test';
import { waitForHydration } from './hydration';

test('a row says what was bought, and the filter keeps one main group in the address', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  await waitForHydration(page);
  const rows = page.locator('tbody tr');
  await expect(rows.filter({ hasText: 'ROYAL BŪVE' })).toContainText(
    'Procurement: Road construction works'
  );
  await page.getByRole('combobox', { name: 'Subject of the procurement' }).click();
  await page.getByRole('option', { name: 'Construction work', exact: true }).click();
  await page.getByRole('button', { name: 'Show' }).click();
  await expect(page).toHaveURL(/\/en\/contracts\?cpv=45$/);
  await expect(rows.filter({ hasNotText: 'Procurement: Road construction works' })).toHaveCount(0);
  await expect(rows.first()).toBeVisible();
  // The download is of the same rows, with the code and its name last.
  const csv = page.getByRole('link', { name: 'Download CSV' });
  await expect(csv).toHaveAttribute('href', '/api/awards/csv?cpv=45&lang=en');
});

test('a buyer’s page has what was bought as a column, in the page’s language', async ({ page }) => {
  await page.goto('/ru/contracts');
  await page.getByRole('link', { name: 'Rīgas dome' }).first().click();
  await expect(page).toHaveURL(/authorityId=\d{11}$/);
  await expect(page.getByRole('columnheader', { name: 'Что куплено' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Заказчик' })).toHaveCount(0);
});

test('a row says what the contract is for, and its words find it', async ({ page }) => {
  await page.goto('/en/contracts');
  await waitForHydration(page);
  const rows = page.locator('tbody tr');
  await expect(rows.filter({ hasText: 'ROYAL BŪVE' })).toContainText('Parauga ielas seguma');
  // In another order, and without the marks.
  await page.getByRole('searchbox', { name: 'Contract title' }).fill('atjaunosana iela');
  await page.getByRole('button', { name: 'Show' }).click();
  await expect(page).toHaveURL(/\/en\/contracts\?title=atjaunosana\+iela$/);
  await expect(rows.filter({ hasNotText: 'Parauga ielas seguma' })).toHaveCount(0);
  await expect(rows.first()).toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'Contract title' })).toHaveValue(
    'atjaunosana iela'
  );
});

test('the table keeps its dates in the frame at 1280 pixels, long marks and titles too', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  for (const path of [
    '/lv/contracts',
    '/lv/contracts?page=2',
    '/ru/contracts',
    '/ru/contracts?page=2',
  ]) {
    await page.goto(path);
    const frame = page.locator('.ds-table__scroll');
    await expect(frame).toBeVisible();
    const over = await frame.evaluate((element) => element.scrollWidth - element.clientWidth);
    expect(over, path).toBe(0);
  }
});
