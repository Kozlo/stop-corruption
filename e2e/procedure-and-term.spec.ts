import { expect, test, type Page } from '@playwright/test';
import { waitForHydration } from './hydration';

// The kind of procedure, the mark "one tender in a competition" and the term of a
// contract, on the made-up rows 63 to 69 (`src/services/awards-fixture-rows.ts`).

const rowOf = ({ page, winner }: { page: Page; winner: string }) =>
  page.getByRole('row').filter({ hasText: winner });

test('a row says how it was awarded only when that is unusual, and marks one tender in a competition', async ({
  page,
}) => {
  await page.goto('/en/contracts?authority=Parauga');
  await expect(page.getByRole('rowheader')).toHaveCount(5);

  const competition = rowOf({ page, winner: 'KONKURSA PIEGĀDE' });
  await expect(competition).toContainText('one tender in a competition');
  await expect(competition).not.toContainText('without a call');

  const direct = rowOf({ page, winner: 'TIEŠĀ PASŪTĪJUMA SERVISS' });
  await expect(direct).toContainText('without a call');
  await expect(direct).not.toContainText('one tender');

  await expect(rowOf({ page, winner: 'PROJEKTA PIEGĀDE' })).toContainText('procedure not stated');
  // A lot of a framework agreement is not marked, though it drew one tender.
  await expect(rowOf({ page, winner: 'IETVARA DAĻA' })).not.toContainText('one tender');
  // An ordinary competition says nothing more than its number.
  await expect(rowOf({ page, winner: 'PIECGADU APKOPE' })).not.toContainText('without a call');
  await expect(rowOf({ page, winner: 'PIECGADU APKOPE' })).not.toContainText('not stated');
});

test('a contract longer than a year says how long it runs, and its badge says one year is compared', async ({
  page,
}) => {
  await page.goto('/en/contracts?winner=APKOPE');
  const three = rowOf({ page, winner: 'TRĪSGADU APKOPE' });
  await expect(three).toContainText('for 3 years');
  await expect(three).toContainText('contract per year 3.0×');
  await expect(three).toContainText('one year of the contract is compared');

  // Five years: the whole price is 2.25 times the turnover, one year's part 0.45: no badge.
  const five = rowOf({ page, winner: 'PIECGADU APKOPE' });
  await expect(five).toContainText('for 5 years');
  await expect(five).not.toContainText('contract ');

  await page.goto('/en/contracts?winner=BEZTERMIŅA');
  const open = rowOf({ page, winner: 'BEZTERMIŅA SERVISS' });
  await expect(open).toContainText('contract 2.2× the turnover');
  await expect(open).not.toContainText('for ');
  await expect(open).not.toContainText('per year');
});

test('the form asks for a kind of procedure and for one tender in a competition, and the address keeps both', async ({
  page,
}) => {
  await page.goto('/en/contracts?authority=Parauga');
  await waitForHydration(page);
  const rows = page.getByRole('rowheader');
  await expect(rows).toHaveCount(5);

  await page.getByRole('checkbox', { name: 'Only competitions with one tender' }).check();
  await page.getByRole('button', { name: 'Show' }).click();
  await expect(page).toHaveURL(/authority=Parauga&single=1$/);
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('KONKURSA PIEGĀDE');
  await expect(
    page.getByRole('checkbox', { name: 'Only competitions with one tender' })
  ).toBeChecked();

  // The address alone says the same, and survives a sort.
  await page.goto('/en/contracts?authority=Parauga&procedure=direct&sort=price');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('TIEŠĀ PASŪTĪJUMA SERVISS');
  await page.getByRole('link', { name: /Bidders/ }).click();
  await expect(page).toHaveURL(/procedure=direct&sort=offers/);
  await expect(rows).toHaveCount(1);

  await page.goto('/en/contracts?authority=Parauga&procedure=unstated');
  await expect(rows).toHaveCount(1);
  await expect(rows.first()).toContainText('PROJEKTA PIEGĀDE');
});

test('the two filters survive a change of language, in the address and in the form', async ({
  page,
}) => {
  await page.goto('/en/contracts?procedure=competition&single=1&sort=price');
  await waitForHydration(page);
  await page.getByRole('button', { name: /Language/ }).click();
  await page.getByRole('link', { name: 'Latviešu' }).click();
  await expect(page).toHaveURL(/\/lv\/contracts\?procedure=competition&single=1&sort=price$/);
  await expect(
    page.getByRole('checkbox', { name: 'Tikai konkursi ar vienu pretendentu' })
  ).toBeChecked();
});

test('a buyer’s panel counts the share over competitions, as the mark does', async ({ page }) => {
  await page.goto('/en/contracts?authority=Parauga');
  await page.getByRole('link', { name: 'Parauga novada pašvaldība' }).first().click();
  await expect(page).toHaveURL(/authorityId=\d{11}$/);
  await expect(page.getByText('Competitions with one tender', { exact: true })).toBeVisible();
  // Five contracts; the competitions that are not frameworks and state a number: 2, one with one tender.
  await expect(page.getByText('50%', { exact: true })).toBeVisible();
  await expect(page.getByText('1 of 2 competitions', { exact: true })).toBeVisible();
  await expect(page.getByText('counted over competitions that are not framework')).toBeVisible();
});

test('the page that explains the data says what the three kinds and the mark are, in each language', async ({
  page,
}) => {
  await page.goto('/en/about');
  await expect(
    page.getByRole('heading', { level: 3, name: 'The kind of procedure' })
  ).toBeVisible();
  // Each mark's long text is folded under "The details".
  const details = page.getByRole('button', { name: 'The details' });
  for (const button of await details.all()) await button.click();
  await expect(
    page.getByText('The Procurement Monitoring Bureau’s own', { exact: false }).first()
  ).toBeVisible();
  await expect(page.getByText('a reason to look and nothing more', { exact: false })).toBeVisible();
  await expect(page.getByText('one year’s part of its price')).toBeVisible();
  await expect(page.getByText('may run for several years while')).toHaveCount(0);
  await page.goto('/lv/about');
  await expect(page.getByRole('heading', { level: 3, name: 'Procedūras veids' })).toBeVisible();
  await page.goto('/ru/about');
  await expect(page.getByRole('heading', { level: 3, name: 'Вид процедуры' })).toBeVisible();
});

test('on a phone the new lines are in the cards', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/en/contracts?winner=APKOPE');
  await expect(rowOf({ page, winner: 'TRĪSGADU APKOPE' })).toContainText('for 3 years');
  await page.goto('/en/contracts?authority=Parauga');
  await expect(rowOf({ page, winner: 'KONKURSA PIEGĀDE' })).toContainText('one tender');
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflows).toBe(false);
  await context.close();
});
