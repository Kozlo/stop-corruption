import { expect, test } from '@playwright/test';
import { waitForHydration } from './hydration';

// The colour scheme in the header's bar: one button with a menu, named by the scheme in effect.
test('the scheme button sets the scheme, which stays after a reload', async ({ page }) => {
  await page.goto('/en/contracts');
  await waitForHydration(page);
  const banner = page.getByRole('banner');
  await banner.getByRole('button', { name: 'Colour scheme: System' }).click();
  await page.getByRole('menuitem', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');

  await page.reload();
  await waitForHydration(page);
  await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');
  await expect(banner.getByRole('button', { name: 'Colour scheme: Dark' })).toBeVisible();
});
