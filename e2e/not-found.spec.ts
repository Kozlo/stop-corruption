import { expect, test } from '@playwright/test';

test('an unknown path under a locale shows the not-found page in that locale, with a working way home', async ({
  page,
}) => {
  const response = await page.goto('/lv/nothing-here');
  expect(response?.status()).toBe(404);
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Lapa nav atrasta');

  // The home link in the header is not marked as the current page: every path is below it.
  await expect(page.getByRole('banner').getByRole('link', { name: 'Līgumi' })).not.toHaveAttribute(
    'aria-current'
  );

  await page.getByRole('link', { name: 'Uz līgumu sarakstu' }).click();
  await expect(page).toHaveURL(/\/lv$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piešķirtie līgumi');
  await expect(page.getByRole('banner').getByRole('link', { name: 'Līgumi' })).toHaveAttribute(
    'aria-current',
    'page'
  );
});

test('an unknown locale is a 404, with no redirect on the way', async ({ page }) => {
  // A dot in the path keeps the proxy out of it, so the locale guard is what answers.
  const response = await page.goto('/xx/page.html');
  expect(response?.request().redirectedFrom()).toBeNull();
  expect(response?.status()).toBe(404);
});
