import { expect, test, type Page } from '@playwright/test';
import { waitForHydration } from './hydration';
import { typeFewestBidders } from './sort-field';

// The list of one winner or one buyer: the page is titled with its name, its figures come first,
// then the list without the column every row would repeat.

const REPEAT = 'SIA "VAIRĀKU LĪGUMU BŪVE"';

// The contracts of the list, not the rows of the panel's own table of reports.
const contractRows = (page: Page) =>
  page.getByRole('table', { name: 'Awarded contracts' }).getByRole('rowheader');

test('a winner’s name opens the list of its contracts, with a panel of what the register says', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  await waitForHydration(page);
  await page.getByRole('link', { name: 'SIA "VAIRĀKU LĪGUMU BŪVE"' }).first().click();

  await expect(page).toHaveURL(/\/en\/contracts\?winnerId=40103999001$/);
  await expect(page.getByRole('heading', { level: 1, name: REPEAT })).toBeVisible();
  await expect(page.getByRole('link', { name: 'All contracts' })).toBeVisible();
  await expect(page.getByText('3 contracts', { exact: true })).toBeVisible();
  await expect(contractRows(page)).toHaveCount(3);
  // Every row is this winner's, so the table leaves the winner out.
  await expect(
    page
      .getByRole('table', { name: 'Awarded contracts' })
      .getByRole('columnheader', { name: /Winner/ })
  ).toHaveCount(0);
  await expect(page.locator('dd', { hasText: /^40103999001$/ })).toBeVisible();
  await expect(page.locator('dd', { hasText: /^12\/04\/2011$/ }).first()).toBeVisible();
  // Three annual reports, newest first, with a loss shown as it is, folded below the chart.
  await page.getByRole('button', { name: 'All figures from the annual reports' }).click();
  const reports = page
    .getByRole('table', { name: 'Annual reports, newest first' })
    .getByRole('row');
  await expect(reports).toHaveCount(4);
  await expect(reports.nth(1)).toContainText('2025');
  await expect(reports.nth(3)).toContainText('2023');
  await expect(reports.nth(3)).toContainText('-€12,800');
});

test('on the list of one winner every other filter and sort still works, Clear keeps the winner, and "All contracts" leads to the list', async ({
  page,
}) => {
  await page.goto('/en/contracts?winnerId=40103999001');
  await waitForHydration(page);
  // A header sort keeps the winner.
  await page.getByRole('link', { name: /Contract price/ }).click();
  await expect(page).toHaveURL(/winnerId=40103999001&sort=price$/);
  await expect(contractRows(page)).toHaveCount(3);
  // The filter is folded, and the ready-made views, which lead away, are not here.
  await expect(page.getByRole('navigation', { name: 'Red flags' })).toHaveCount(0);
  await expect(page.getByRole('spinbutton', { name: /Contract price from/ })).toBeHidden();
  await page.getByRole('button', { name: 'Filter these contracts' }).click();
  // The form keeps the winner when another filter is sent.
  await page.getByRole('spinbutton', { name: /Contract price from/ }).fill('300000');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/winnerId=40103999001/);
  await expect(page).toHaveURL(/priceMin=300000/);
  await expect(contractRows(page)).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1, name: REPEAT })).toBeVisible();
  // An active filter is seen: the fold is open, with its count. Clear keeps the winner.
  await expect(page.getByRole('button', { name: 'Filter these contracts (1)' })).toBeVisible();
  await page.getByRole('link', { name: 'Clear' }).click();
  await expect(page).toHaveURL(/\/en\/contracts\?winnerId=40103999001$/);
  await expect(contractRows(page)).toHaveCount(3);
  await page.getByRole('link', { name: 'All contracts' }).click();
  await expect(page).toHaveURL(/\/en\/contracts$/);
  await expect(page.getByText('71 contracts')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Clear' })).toBeVisible();
});

test('a company with no annual reports says so, and a removed company says when it was removed', async ({
  page,
}) => {
  await page.goto('/en/contracts?winnerId=40203555666');
  await expect(page.getByText('holds no annual report for this company')).toBeVisible();
  await expect(page.getByRole('table', { name: 'Annual reports, newest first' })).toHaveCount(0);

  await page.goto('/en/contracts?winnerId=40103888999');
  await expect(page.getByText('Removed from the register on 01/12/2026')).toBeVisible();
});

test('a number that never won says the list holds no contracts, and a malformed one is ignored', async ({
  page,
}) => {
  await page.goto('/en/contracts?winnerId=40999999999');
  await expect(page.getByText('The list holds no contracts for number 40999999999.')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'No contracts match' })).toBeVisible();

  await page.goto('/en/contracts?winnerId=not-a-number&authorityId=a%20b');
  await expect(page.getByText('71 contracts')).toBeVisible();
  await expect(page.getByText('The list holds no contracts for number')).toHaveCount(0);
});

test('a buyer’s name opens the list of its contracts, with a panel that says it is counted over competitions', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  await waitForHydration(page);
  await page.getByRole('link', { name: 'Rīgas dome', exact: true }).click();

  await expect(page).toHaveURL(/\/en\/contracts\?authorityId=4000\d{7}$/);
  const name = 'Rīgas dome';
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
  await expect(contractRows(page)).toHaveCount(1);
  await expect(page.getByText('Competitions with one tender', { exact: true })).toBeVisible();
  await expect(page.getByText('0%', { exact: true })).toBeVisible();
  await expect(page.getByText('0 of 1 competitions', { exact: true })).toBeVisible();
  await expect(
    page.getByText('counted over competitions that are not framework agreements')
  ).toBeVisible();
});

test('a buyer with several contracts counts them, and the count is the list’s own', async ({
  page,
}) => {
  await page.goto('/en/contracts?authority=jelgavas');
  await page.getByRole('link', { name: 'Jelgavas pilsētas pašvaldība' }).first().click();
  await expect(page).toHaveURL(/authorityId=4000\d{7}$/);
  const summary = await page
    .getByText(/^\d+ contracts$/)
    .first()
    .innerText();
  const count = summary.split(' ')[0] ?? '';
  expect(Number(count)).toBeGreaterThan(1);
  await expect(page.getByRole('term').filter({ hasText: 'Contracts in the list' })).toBeVisible();
  await expect(
    page
      .locator('dd')
      .filter({ hasText: new RegExp(`^${count}$`) })
      .first()
  ).toBeVisible();
  await expect(contractRows(page)).toHaveCount(Math.min(Number(count), 25));
});

test('a buyer’s page names who wins most often, and a name leads to the contracts of the two', async ({
  page,
}) => {
  await page.goto('/en/contracts?authorityId=40001384136');
  await waitForHydration(page);
  const top = page.getByRole('table', { name: 'Wins most often' });
  await expect(top.getByRole('row')).toHaveCount(2);
  await expect(top.getByRole('cell')).toHaveText('3');
  await top.getByRole('link', { name: 'SIA "VIENĪGAIS PIEDĀVĀTĀJS"' }).click();
  await expect(page).toHaveURL(/\?winnerId=40103999002&authorityId=40001384136$/);
  await expect(page.getByText('3 contracts', { exact: true })).toBeVisible();
  await expect(page).toHaveTitle(/^SIA "VIENĪGAIS PIEDĀVĀTĀJS" and Jelgavas pilsētas pašvaldība/);
});

test('on a phone the sort select keeps the winner', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/en/contracts?winnerId=40103999001');
  await waitForHydration(page);
  await typeFewestBidders(page);
  await page.getByRole('button', { name: 'Sort', exact: true }).click();
  await expect(page).toHaveURL(/winnerId=40103999001&sort=offers&direction=asc$/);
  await context.close();
});
