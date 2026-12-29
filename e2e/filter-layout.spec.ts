import { expect, test, type Page } from '@playwright/test';

// The filter grid is laid out by the package; these hold what the app asked of it: the decision
// dates take two cells (the app's class, globals.css), and nothing else is pushed out of line.

const box = async ({ page, group }: { page: Page; group: string }) => {
  const found = await page
    .getByRole('group', { name: group })
    .locator('input')
    .first()
    .boundingBox();
  if (found === null) throw new Error(`no box for ${group}`);
  return found;
};

const halves = async ({ page, group }: { page: Page; group: string }) => {
  const [from, to] = await page.getByRole('group', { name: group }).locator('input').all();
  const [first, second] = [await from?.boundingBox(), await to?.boundingBox()];
  if (first == null || second == null) throw new Error(`no halves for ${group}`);
  return { first, second };
};

for (const colorScheme of ['light', 'dark'] as const) {
  test(`at 1280 pixels each range is one line, the dates take two cells and the boxes of a row line up (${colorScheme})`, async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      colorScheme,
    });
    const page = await context.newPage();
    await page.goto('/en/contracts');
    await page.getByText('More filters').click();
    // The panel opens with an animation: measure once it has finished.
    await page
      .locator('form')
      .evaluate((form) =>
        Promise.all(form.getAnimations({ subtree: true }).map((a) => a.finished))
      );

    // Each pair stands side by side, the dates too: one half beside the other, not over it.
    for (const group of ['Contract price, €', 'Number of bidders', 'Decision date']) {
      const { first, second } = await halves({ page, group });
      expect(second.y, group).toBeCloseTo(first.y, 0);
      expect(second.x, group).toBeGreaterThan(first.x + first.width - 1);
    }
    // The dates have room for the browser's pattern and its picker button: a box of 20rem or more.
    const dates = await halves({ page, group: 'Decision date' });
    expect(dates.second.x + dates.second.width - dates.first.x).toBeGreaterThanOrEqual(320);

    // The boxes of the "more" row share a top, whatever each is: the bidders, the dates, the buyer kind.
    const bidders = await box({ page, group: 'Number of bidders' });
    const decided = await box({ page, group: 'Decision date' });
    const kind = await page.getByRole('combobox', { name: 'Kind of buyer' }).boundingBox();
    expect(decided.y).toBeCloseTo(bidders.y, 0);
    expect(kind?.y).toBeCloseTo(bidders.y, 0);
    // The buyer kind has its own cell, to the right of the dates.
    expect(kind?.x ?? 0).toBeGreaterThan(decided.x + decided.width);

    // The second row: the price range and the select beside it, on one line.
    const price = await box({ page, group: 'Contract price, €' });
    const age = await page
      .getByRole('combobox', { name: 'Winner’s age on the decision day' })
      .boundingBox();
    expect(age?.y).toBeCloseTo(price.y, 0);
    await context.close();
  });
}

test('no page of the list scrolls sideways at 1280 pixels, in any language', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await context.newPage();
  for (const path of ['/lv', '/en', '/ru'].flatMap((l) =>
    ['', '?page=2', '?page=3'].map((q) => `${l}/contracts${q}`)
  )) {
    await page.goto(path);
    await expect(page.locator('tbody td').first()).toBeVisible();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect({ path, width }).toEqual({ path, width: 1280 });
  }
  await context.close();
});
