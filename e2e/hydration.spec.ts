import { expect, test } from '@playwright/test';
import { waitForHydration } from './hydration';

// The helper is checked on a made-up page, so the order in which the real page hydrates
// (the header first, the list behind it) does not make the result depend on timing.
const PAGE = `<button id="menu">Menu</button><form id="filters"><input name="q"></form>`;

test('waitForHydration waits for the filter form, not for another component', async ({ page }) => {
  page.setDefaultTimeout(500);
  await page.setContent(PAGE);
  // The header's button has been hydrated; the form has not.
  await page.evaluate(() =>
    Object.assign(document.querySelector('#menu') ?? {}, { __reactProps$x: {} })
  );
  await expect(waitForHydration(page)).rejects.toThrow(/Timeout/);

  // A form that React has touched but that has no submit handler of its own is not it either.
  await page.evaluate(() =>
    Object.assign(document.querySelector('#filters') ?? {}, { __reactProps$x: {} })
  );
  await expect(waitForHydration(page)).rejects.toThrow(/Timeout/);

  await page.evaluate(() =>
    Object.assign(document.querySelector('#filters') ?? {}, {
      __reactProps$x: { onSubmit: () => undefined },
    })
  );
  page.setDefaultTimeout(5000);
  await waitForHydration(page);
});
