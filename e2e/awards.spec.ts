import { expect, test, type Page } from '@playwright/test';
import { blockScripts, waitForHydration } from './hydration';

const rowHeaders = (page: Page) => page.getByRole('rowheader');

test('a filter typed and sent with Enter narrows the list in place and lands in the address', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  await expect(page.getByText('71 contracts')).toBeVisible();
  await waitForHydration(page);
  // A value on `window` is lost by a document navigation.
  await page.evaluate(() => Object.assign(window, { stillTheSameDocument: true }));

  await page.getByRole('searchbox', { name: 'Buyer' }).click();
  // Accent-blind: "rigas" finds "Rīgas dome" and "Rīgas ūdens".
  await page.keyboard.type('rigas');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/en\/contracts\?authority=rigas$/);
  await expect(page.getByText('2 contracts')).toBeVisible();
  await expect(rowHeaders(page)).toHaveCount(2);
  expect(await page.evaluate(() => Reflect.get(window, 'stillTheSameDocument'))).toBe(true);
  // Focus lands on the count, not on the page's body.
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.textContent))
    .toBe('2 contracts');
});

test('a buyer who is a private person says so, has no number, and is last in either order', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  const buyer = page.getByRole('row').filter({ hasText: 'PRIVĀTPERSONAS PIEGĀDE' });
  await expect(buyer.getByRole('cell').nth(0)).toHaveText('Private person');
  await expect(buyer.getByRole('link', { name: /^Documents \(EIS\):/ })).toHaveAccessibleName(
    /^Documents \(EIS\): Private person/
  );
  // A buyer who is a private person has no link to its contracts; the winner still has one.
  await expect(buyer.getByRole('link', { name: /PRIVĀTPERSONAS/ })).toHaveCount(1);
  await expect(buyer.locator('a[href*="authorityId"]')).toHaveCount(0);

  for (const direction of ['asc', 'desc']) {
    await page.goto(`/en/contracts?sort=authority&direction=${direction}&page=3`);
    await expect(page.getByRole('row').last()).toContainText('PRIVĀTPERSONAS PIEGĀDE');
  }
  // A search for a buyer never finds it.
  await page.goto('/en/contracts?authority=private');
  await expect(page.getByRole('heading', { name: 'No contracts match' })).toBeVisible();
});

test('a header sorts the list with the keyboard, marks it with aria-sort and keeps the filters', async ({
  page,
}) => {
  await page.goto('/en/contracts?winner=sabiedr%C4%ABba');
  await expect(page.getByRole('columnheader', { name: 'Decision' })).toHaveAttribute(
    'aria-sort',
    'descending'
  );

  const price = page.getByRole('link', { name: /Contract price/ });
  await price.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/en\/contracts\?winner=sabiedr%C4%ABba&sort=price$/);
  await expect(page.getByRole('columnheader', { name: /Contract price/ })).toHaveAttribute(
    'aria-sort',
    'descending'
  );
  await expect(rowHeaders(page).first()).toContainText('ROYAL BŪVE');

  // The sorted header now links to the opposite direction.
  await page.getByRole('link', { name: /Contract price/ }).focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/direction=asc/);
  await expect(page.getByRole('searchbox', { name: 'Winner' })).toHaveValue('sabiedrība');
  await expect(page.getByRole('columnheader', { name: /Contract price/ })).toHaveAttribute(
    'aria-sort',
    'ascending'
  );
});

test('the sort select (for phones) is chosen and sent with the keyboard, in place', async ({
  page,
}) => {
  await page.goto('/en/contracts?priceMin=10000');
  await waitForHydration(page);
  await page.evaluate(() => Object.assign(window, { stillTheSameDocument: true }));

  await page.getByRole('combobox', { name: 'Sort by' }).focus();
  // Typing the first letters of an option chooses it, on a closed select, on every platform.
  await page.keyboard.type('Bidders: fewest');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/\/en\/contracts\?priceMin=10000&sort=offers&direction=asc$/);
  expect(await page.evaluate(() => Reflect.get(window, 'stillTheSameDocument'))).toBe(true);
});

test('a page link keeps the filters, and the next page shows them still set', async ({ page }) => {
  await page.goto('/en/contracts?priceMin=10000&sort=price');
  const pages = page.getByRole('navigation', { name: 'Pages of contracts' });
  const pageTwo = pages.getByRole('link', { name: 'Go to page 2' });
  await expect(pageTwo).toHaveAttribute('href', '/en/contracts?priceMin=10000&sort=price&page=2');

  await pageTwo.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/page=2$/);
  await expect(pages.getByRole('link', { name: 'Page 2, current page' })).toBeVisible();
  await expect(page.getByRole('spinbutton', { name: /Contract price from/ })).toHaveValue('10000');
});

test('a person is shown as a private person, with no name and no number', async ({ page }) => {
  await page.goto('/en/contracts?sort=price&direction=asc');
  const person = page.getByRole('row').filter({
    has: page.getByRole('rowheader', { name: 'Private person', exact: true }),
  });
  await expect(person).toHaveCount(1);
  await expect(person.getByRole('rowheader')).toHaveText('Private person');
  // The fixture row carries a name, to prove that the page never shows it.
  await expect(page.getByText('Neparādāmais')).toHaveCount(0);
});

test('a company under two years old is marked with its age; one registered after the decision says so instead', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  const young = page.getByRole('row').filter({ hasText: 'JAUNAIS SPĒLMANIS' });
  await expect(young).toContainText('winner 7 mo. old');
  const later = page.getByRole('row').filter({ hasText: 'PĒC LĒMUMA' });
  await expect(later).toContainText('registered after the decision');
  await expect(later).not.toContainText('mo. old');
});

test('legal forms are shortened, a framework agreement says so, and an empty search says so', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  await expect(rowHeaders(page).first()).toHaveText('SIA "ROYAL BŪVE"');
  await expect(page.getByText('framework agreement')).toBeVisible();

  await page.goto('/en/contracts?winner=zzzzzz');
  await expect(page.getByRole('heading', { name: 'No contracts match' })).toBeVisible();
});

test('the old /data address redirects for good to the list, in each language, keeping the query', async ({
  request,
}) => {
  for (const locale of ['lv', 'en', 'ru']) {
    const response = await request.get(`/${locale}/data?x=1`, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    const location = new URL(response.headers()['location'] ?? '', 'http://localhost');
    expect(location.pathname).toBe(`/${locale}/contracts`);
    expect(location.search).toBe('?x=1');
  }
});

test('the sort select works with no script: ?order= sorts, and the header shows it', async ({
  page,
}) => {
  await page.goto('/lv/contracts?order=price-asc');
  await expect(page.getByRole('columnheader', { name: /Līgumcena/ })).toHaveAttribute(
    'aria-sort',
    'ascending'
  );
  await expect(rowHeaders(page).first()).toContainText('PRIVĀTPERSONAS PIEGĀDE');
});

test('before the script has loaded the selects are the native ones: a filter and the sort are chosen and sent as a plain GET', async ({
  page,
}) => {
  // The app's script files never arrive, so the page is never hydrated; its stylesheets do.
  await blockScripts(page);
  await page.goto('/en/contracts');
  await expect(page.getByText('71 contracts')).toBeVisible();
  // The stylesheets arrived: the page is not the browser's bare one (the body has the theme's canvas).
  await expect(page.locator('body')).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  // Before hydration the field its label finds is the native <select>, which posts with the form.
  const share = page.getByRole('combobox', { name: 'Contract against the winner’s turnover' });
  await expect(share).toHaveJSProperty('tagName', 'SELECT');
  await share.selectOption({ label: 'At least twice the turnover' });
  await page.getByRole('button', { name: 'Show' }).click();
  await expect(page).toHaveURL(/[?&]share=double(&|$)/);
  await expect(page.getByText('71 contracts')).toHaveCount(0);
  await expect(share).toHaveValue('double');

  const sort = page.getByRole('combobox', { name: 'Sort by' });
  await sort.selectOption({ label: 'Bidders: fewest first' });
  await page.getByRole('button', { name: 'Sort' }).click();
  await expect(page).toHaveURL(/[?&]order=offers-asc(&|$)/);
  await expect(page).toHaveURL(/[?&]share=double(&|$)/);
  await expect(page.getByRole('columnheader', { name: /Bidders/ })).toHaveAttribute(
    'aria-sort',
    'ascending'
  );
});

test('Clear empties the fields that were typed in', async ({ page }) => {
  await page.goto('/en/contracts');
  await waitForHydration(page);
  await page.getByRole('searchbox', { name: 'Buyer' }).click();
  await page.keyboard.type('rigas');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/authority=rigas$/);
  await expect(page.getByText('2 contracts')).toBeVisible();

  await page.getByRole('link', { name: 'Clear' }).click();
  await expect(page).toHaveURL(/\/en\/contracts$/);
  await expect(page.getByText('71 contracts')).toBeVisible();
  await expect(page.getByRole('searchbox', { name: 'Buyer' })).toHaveValue('');
});

test('a phone gets cards, each value labelled, with no sideways scroll', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/lv/contracts');
  const first = page.getByRole('row').filter({ hasText: 'ROYAL BŪVE' });
  // The labels are drawn by CSS from `data-label`, so they are not in the text.
  await expect(first.getByRole('cell').nth(1)).toHaveAttribute(
    'data-label',
    'Līgumcena, € bez PVN'
  );
  const overflows = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(overflows).toBe(false);
  await context.close();
});

test('on a phone the red flags are one line that scrolls sideways, and a card has no line with only a dash', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.goto('/lv/contracts');
  const flags = page.getByRole('navigation', { name: 'Riska pazīmes' });
  const tops = await flags
    .getByRole('link')
    .evaluateAll((links) => links.map((link) => Math.round(link.getBoundingClientRect().top)));
  expect(tops).toHaveLength(8);
  expect(new Set(tops).size).toBe(1);
  expect(await flags.evaluate((row) => row.scrollWidth > row.clientWidth)).toBe(true);

  // Every cell is still in the page (a screen reader counts the columns), and no line a visitor
  // can see is only a dash.
  const cells = await page.locator('tbody td').evaluateAll((all) =>
    all.map((cell) => ({
      dash: cell.textContent === '—',
      seen: cell.getBoundingClientRect().height > 1,
    }))
  );
  expect(cells.some((cell) => cell.dash)).toBe(true);
  expect(cells.filter((cell) => cell.dash && cell.seen)).toEqual([]);
  expect(cells.filter((cell) => !cell.dash && !cell.seen)).toEqual([]);
  await context.close();
});

test('the page says how fresh its data is, in the language of the page', async ({ page }) => {
  await page.goto('/en/contracts');
  await expect(page.getByText(/^Data up to \d{2}\/\d{2}\/\d{4}$/)).toBeVisible();
  await page.goto('/lv/contracts');
  await expect(page.getByText(/^Dati līdz \d{2}\.\d{2}\.\d{4}$/)).toBeVisible();
  await page.goto('/ru/contracts');
  await expect(page.getByText(/^Данные по \d{2}\.\d{2}\.\d{4}$/)).toBeVisible();
});

test('a row is marked where the contract is at least as large as the winner’s turnover, and the turnover is on the winner’s page', async ({
  page,
}) => {
  await page.goto('/en/contracts?winner=ROYAL');
  const row = page.getByRole('row').filter({ hasText: 'ROYAL BŪVE' });
  await expect(row).toContainText('contract 2.0× the turnover');
  await expect(row).not.toContainText('1,185,026');
});

test('the share filter keeps only comparable rows with a contract at least twice the turnover, in place', async ({
  page,
}) => {
  await page.goto('/en/contracts');
  await expect(page.getByText('71 contracts')).toBeVisible();
  await waitForHydration(page);
  // The select draws its own list: open it and click the option, as a person does.
  await page.getByRole('combobox', { name: 'Contract against the winner’s turnover' }).click();
  await page.getByRole('option', { name: 'At least twice the turnover' }).click();
  await page.getByRole('button', { name: 'Show' }).click();

  await expect(page).toHaveURL(/\/en\/contracts\?share=double$/);
  const rows = rowHeaders(page);
  await expect(rows.first()).toBeVisible();
  expect(await rows.count()).toBeLessThan(71);
  // Every row left is marked; a group, a framework agreement and a row with no report are not among them.
  const marked = page
    .getByRole('row')
    .filter({ hasText: /contract (per year )?\d|had no turnover/ });
  await expect(marked).toHaveCount(await rows.count());
  await expect(page.getByText('PROJEKTU BŪVNIEKS')).toHaveCount(0);
  await expect(page.getByText('Komunālie un partneri')).toHaveCount(0);
  await expect(page.getByText('Ietvara piegāde')).toHaveCount(0);
});

test('the largest share sorts first with a turnover of 0 on top, and rows that cannot be compared come last', async ({
  page,
}) => {
  await page.goto('/en/contracts?sort=share&direction=desc');
  await expect(rowHeaders(page).first()).toContainText('JAUNAIS SPĒLMANIS');
  await page.goto('/en/contracts?sort=share&direction=asc&page=3');
  await expect(page.getByRole('row').last()).not.toContainText('contract is');
});

test('with the marks written out in full the table still fits at 1280 pixels, in Latvian', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto('/lv/contracts?share=half');
  await expect(page.getByText('līgums 2,0×').first()).toBeVisible();
  const overflows = await page.evaluate(() => {
    const scroller = document.querySelector('.ds-table__scroll');
    return scroller === null || scroller.scrollWidth > scroller.clientWidth;
  });
  expect(overflows).toBe(false);
  await context.close();
});

test('the unfiltered Latvian list fits its frame at 1280 pixels, with no sideways scroll in the table', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  await page.goto('/lv/contracts');
  await expect(page.getByRole('rowheader').first()).toBeVisible();
  const frame = await page.evaluate(() => {
    const scroller = document.querySelector('.ds-table__scroll');
    return scroller === null
      ? null
      : { scroll: scroller.scrollWidth, client: scroller.clientWidth };
  });
  expect(frame).not.toBeNull();
  expect(frame?.scroll).toBeLessThanOrEqual(frame?.client ?? 0);
  await context.close();
});
