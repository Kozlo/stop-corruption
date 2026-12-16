import { expect, test, type Page } from '@playwright/test';
import { waitForHydration } from './hydration';

/** Tab until the focused element has this name (at most `limit` presses): only the keyboard. */
const tabTo = async ({ page, name, limit }: { page: Page; name: string; limit: number }) => {
  for (let step = 0; step < limit; step += 1) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
    if (focused.includes(name)) return;
  }
  throw new Error(`Tab did not reach "${name}" in ${limit} presses`);
};

const chooseWithKeys = async ({ page, language }: { page: Page; language: string }) => {
  await waitForHydration(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to main content' })).toBeFocused();
  const button = page.getByRole('button', { name: /Language/ });
  // Skip link, logo, three links, the scheme switch (one stop: a radio group), then the language.
  await tabTo({ page, name: 'EN', limit: 6 });
  await expect(button).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(button).toHaveAttribute('aria-expanded', 'true');
  await tabTo({ page, name: language, limit: 4 });
  await page.keyboard.press('Enter');
};

test('the language menu changes the language and keeps the filters, the sort and the page', async ({
  page,
}) => {
  await page.goto('/en/contracts?priceMin=10000&sort=price&page=2');
  await chooseWithKeys({ page, language: 'Latviešu' });

  await expect(page).toHaveURL(/\/lv\/contracts\?priceMin=10000&sort=price&page=2$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Piešķirtie līgumi');
  await expect(page.getByRole('spinbutton', { name: /Līgumcena no/ })).toHaveValue('10000');
});

test('on a phone the language is changed from the foot of the menu, with the filters kept', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/en/contracts?priceMin=10000&sort=price');
  await waitForHydration(page);
  await page.getByRole('button', { name: 'Menu' }).click();
  const menu = page.getByRole('dialog', { name: 'Menu' });
  // The bar's own language menu is not shown on a phone: the foot has every language at once.
  await expect(page.getByRole('button', { name: /Language/ })).toBeHidden();
  await expect(menu.getByRole('link', { name: 'LV' })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'EN' })).toHaveAttribute('aria-current', 'true');
  await menu.getByRole('link', { name: 'LV' }).click();

  await expect(page).toHaveURL(/\/lv\/contracts\?priceMin=10000&sort=price$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'lv');
  await expect(page.getByRole('dialog', { name: 'Izvēlne' })).toBeHidden();
  await context.close();
});

test('Russian is a language of the site', async ({ page }) => {
  await page.goto('/en/contracts?winner=sia');
  await chooseWithKeys({ page, language: 'Русский' });

  await expect(page).toHaveURL(/\/ru\/contracts\?winner=sia$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'ru');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Присуждённые договоры');
});
