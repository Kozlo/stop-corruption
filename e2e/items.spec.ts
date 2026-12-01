import { expect, test } from '@playwright/test';
import { waitForHydration } from './hydration';

test('a filter typed and sent with Enter changes the list in place, with a clean address', async ({
  page,
}) => {
  await page.goto('/en/items');
  await expect(page.getByText('60 items')).toBeVisible();
  await waitForHydration(page);
  // A value on `window` is lost by a document navigation.
  await page.evaluate(() => Object.assign(window, { stillTheSameDocument: true }));

  await page.getByRole('searchbox', { name: 'Search' }).click();
  await page.keyboard.type('o');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/en\/items\?q=o$/);
  await expect(page.getByText('52 items')).toBeVisible();
  expect(await page.evaluate(() => Reflect.get(window, 'stillTheSameDocument'))).toBe(true);

  const names = page.getByRole('rowheader');
  await expect(names).toHaveCount(10);
  for (const name of await names.allTextContents()) {
    expect(name.toLowerCase()).toContain('o');
  }

  const pageTwo = page.getByRole('navigation', { name: 'Item pages' }).getByRole('link', {
    name: 'Go to page 2',
  });
  await expect(pageTwo).toHaveAttribute('href', '/en/items?q=o&page=2');
});

test('the sort is chosen and sent with the keyboard, in place', async ({ page }) => {
  await page.goto('/en/items');
  await waitForHydration(page);
  await page.evaluate(() => Object.assign(window, { stillTheSameDocument: true }));

  await page.getByRole('combobox', { name: 'Sort by' }).focus();
  // Typing the first letter of an option chooses it, on a closed select, on every platform.
  await page.keyboard.press('P');
  await page.keyboard.press('P');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/en\/items\?sort=price-desc$/);
  await expect(page.getByRole('rowheader').first()).toHaveText('Standing desk Pro');
  expect(await page.evaluate(() => Reflect.get(window, 'stillTheSameDocument'))).toBe(true);
});
