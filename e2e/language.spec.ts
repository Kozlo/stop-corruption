import { expect, test, type Page } from '@playwright/test';
import { waitForHydration } from './hydration';

/** Tab to the language button, open it, and choose Latviešu: only the keyboard. */
const chooseLatvianWithKeys = async (page: Page) => {
  await waitForHydration(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  // Skip link, logo, Home, Items, then the language button.
  for (let step = 0; step < 4; step += 1) await page.keyboard.press('Tab');
  const button = page.getByRole('button', { name: /Language/ });
  await expect(button).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'English' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Latviešu' })).toBeFocused();
  await page.keyboard.press('Enter');
};

test('the home page changes language with the keyboard and stays on the same page', async ({
  page,
}) => {
  await page.goto('/en');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Welcome to the starter');

  await chooseLatvianWithKeys(page);

  await expect(page).toHaveURL(/\/lv$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Laipni lūdzam startā');
});

test('a filtered, paged list changes language and keeps its page and its filter', async ({
  page,
}) => {
  await page.goto('/en/items?q=o&page=2');
  await chooseLatvianWithKeys(page);

  await expect(page).toHaveURL(/\/lv\/items\?q=o&page=2$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Vienības');
  await expect(page.getByRole('searchbox', { name: 'Meklēt' })).toHaveValue('o');
});
