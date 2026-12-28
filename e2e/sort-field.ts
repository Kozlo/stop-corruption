import { expect, type Page } from '@playwright/test';

/**
 * Chooses "Bidders: fewest first" by typing on the closed sort field, as a keyboard user may. The
 * field reads what is typed a moment after the page has hydrated, so it is typed again until the
 * field shows it (each time after the field has forgotten the letters before).
 */
export const typeFewestBidders = async (page: Page): Promise<void> => {
  const field = page.getByRole('combobox', { name: 'Sort by' });
  await field.focus();
  await expect(async () => {
    await page.keyboard.type('Bidders');
    await expect(field).toContainText('Bidders: fewest first', { timeout: 500 });
  }).toPass({ intervals: [1000] });
};
