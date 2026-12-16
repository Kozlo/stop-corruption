import { expect, test } from '@playwright/test';
import { waitForHydration } from './hydration';

// The page "Where to look" and the ready-made views it opens in the list, on the made-up rows
// (`src/services/awards-fixture-rows.ts`: row 2 is at the limit, three generated rows are the
// repeated single tenders of one buyer and one company).

test('each view card counts its contracts and opens the list with exactly that many', async ({
  page,
}) => {
  await page.goto('/en/flags');
  const card = page.locator('article#repeat');
  await expect(card).toContainText('The same buyer, the same company, one tender again');
  await expect(card.getByRole('link', { name: 'Show 3 contracts' })).toBeVisible();
  await card.getByRole('link', { name: 'Show 3 contracts' }).click();
  await expect(page).toHaveURL(/\/en\/contracts\?repeat=1&sort=authority&direction=asc$/);
  await expect(page.getByText('3 contracts', { exact: true })).toBeVisible();
  await expect(page.getByRole('note')).toContainText(
    'The same buyer, the same company, one tender again'
  );
  await expect(page.getByRole('rowheader')).toHaveCount(3);
});

test('a small procurement at its limit is marked in the list, and the view says why', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  await waitForHydration(page);
  await page
    .getByRole('navigation', { name: 'Where to look' })
    .getByRole('link', { name: 'At the small-procurement limit' })
    .click();
  await expect(page).toHaveURL(/\/en\/contracts\?limit=1&sort=price$/);
  await expect(page.getByText('1 contract', { exact: true })).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: 'JAUNAIS SPĒLMANIS' })).toContainText(
    'at the limit of a small procurement'
  );
  await page.getByRole('link', { name: 'Why this view' }).click();
  await expect(page).toHaveURL(/\/en\/flags#limit$/);
});

test('one more filter leaves the view, and the note gives way to the list of views', async ({
  page,
}) => {
  await page.goto('/en/contracts?single=1&priceMin=1000');
  await expect(page.getByRole('note')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Where to look' })).toBeVisible();
});

test('the page is in Latvian and Russian, and links to the places to report', async ({ page }) => {
  await page.goto('/lv/flags');
  await expect(page.getByRole('heading', { level: 1, name: 'Kur skatīties' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Kā ziņot KNAB/ })).toHaveAttribute(
    'href',
    'https://www.knab.gov.lv/lv/ka-zinot-knab'
  );
  await page.goto('/ru/flags');
  await expect(page.getByRole('heading', { level: 1, name: 'Куда смотреть' })).toBeVisible();
});

test('the view of small purchases that add up shows the parts of one buyer and one company', async ({
  page,
}) => {
  await page.goto('/en/flags');
  const card = page.locator('article#split');
  await expect(card).toContainText('Small purchases from one company that add up past the limit');
  await card.getByRole('link', { name: 'Show 2 contracts' }).click();
  await expect(page).toHaveURL(/\/en\/contracts\?split=1&sort=authority&direction=asc$/);
  await expect(page.getByRole('note')).toContainText('The law forbids splitting');
  await expect(page.getByRole('rowheader')).toHaveCount(2);
  await expect(page.getByRole('row').filter({ hasText: 'DAĻĀS PIEGĀDĀTS' })).toHaveCount(2);
});
