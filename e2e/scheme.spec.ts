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

// On a phone the menu's foot shows the three choices with their names, not one icon to press through.
test('the phone menu offers the three schemes by name', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/en/contracts');
  await waitForHydration(page);
  await page.getByRole('banner').getByRole('button', { name: 'Menu' }).click();
  const schemes = page.getByRole('group', { name: 'Colour scheme' });
  await expect(schemes.getByRole('radio')).toHaveCount(3);
  await schemes.getByRole('radio', { name: 'Dark' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');
});
