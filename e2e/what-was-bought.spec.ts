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
  await expect(page.getByRole('columnheader', { name: 'Предмет закупки' })).toBeVisible();
  await expect(page.getByRole('columnheader', { name: 'Заказчик' })).toHaveCount(0);
});
