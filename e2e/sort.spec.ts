import { expect, test } from '@playwright/test';
import { waitForHydration } from './hydration';
import { typeFewestBidders } from './sort-field';

// The sort field in the toolbar: what a phone has in place of the table's headers.

test('an order picked from the open sort list sorts at once, in place, with no button to press', async ({
  page,
}) => {
  await page.goto('/en/contracts?priceMin=10000');
  await waitForHydration(page);
  await page.evaluate(() => Object.assign(window, { stillTheSameDocument: true }));
  await expect(page.getByRole('button', { name: 'Sort', exact: true })).toHaveCount(0);

  await page.getByRole('combobox', { name: 'Sort by' }).click();
  await page.getByRole('option', { name: 'Bidders: fewest first' }).click();

  await expect(page).toHaveURL(/\/en\/contracts\?priceMin=10000&sort=offers&direction=asc$/);
  await expect(page.getByRole('columnheader', { name: /Bidders/ })).toHaveAttribute(
    'aria-sort',
    'ascending'
  );
  expect(await page.evaluate(() => Reflect.get(window, 'stillTheSameDocument'))).toBe(true);
  // The field was made again with the new query: the focus lands on the count, not on the body.
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.textContent))
    .toMatch(/^\d+ contracts$/);
});

test('an order typed on the closed sort field brings its button, and leaves the visitor to go elsewhere', async ({
  page,
}) => {
  await page.goto('/en/contracts?priceMin=10000');
  await waitForHydration(page);
  await page.evaluate(() => Object.assign(window, { stillTheSameDocument: true }));

  // Typed, then a filter filled in instead: nothing is sent, and the text stays.
  await typeFewestBidders(page);
  const winner = page.getByRole('searchbox', { name: 'Winner' });
  await winner.click();
  await winner.pressSequentially('royal', { delay: 50 });
  await expect(winner).toHaveValue('royal');
  await expect(page).toHaveURL(/priceMin=10000$/);
  await winner.fill('');

  await page.getByRole('button', { name: 'Sort', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/contracts\?priceMin=10000&sort=offers&direction=asc$/);
  await expect(page.getByRole('button', { name: 'Sort', exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => Reflect.get(window, 'stillTheSameDocument'))).toBe(true);
});

test('a link pressed after an order was typed goes where it says', async ({ page }) => {
  await page.goto('/en/contracts?offersMin=1');
  await waitForHydration(page);
  await typeFewestBidders(page);
  await page.getByRole('link', { name: 'Clear', exact: true }).click();
  await expect(page).toHaveURL(/\/en\/contracts$/);
});

test('the sort select works with no script: ?order= sorts, and the header shows it', async ({
  page,
}) => {
  await page.goto('/lv/contracts?order=price-asc');
  await expect(page.getByRole('columnheader', { name: /Līgumcena/ })).toHaveAttribute(
    'aria-sort',
    'ascending'
  );
  await expect(page.getByRole('rowheader').first()).toContainText('PRIVĀTPERSONAS PIEGĀDE');
});
