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

// On a phone the menu's foot shows the three choices, each name whole on one line: in a tray of
// three equal parts the names broke inside a word.
for (const { locale, menu, dark } of [
  { locale: 'en', menu: 'Menu', dark: 'Dark' },
  { locale: 'lv', menu: 'Izvēlne', dark: 'Tumša' },
  { locale: 'ru', menu: 'Меню', dark: 'Тёмная' },
]) {
  for (const width of [320, 390]) {
    test(`the phone menu names the three schemes in full (${locale}, ${width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${locale}/contracts`);
      await waitForHydration(page);
      await page.getByRole('banner').getByRole('button', { name: menu }).click();
      const schemes = page.locator('dialog label').filter({ has: page.locator('[name="scheme"]') });
      await expect(schemes).toHaveCount(3);
      const lines = await schemes.evaluateAll((labels) =>
        labels.map((label) => {
          const words = document.createTreeWalker(label, NodeFilter.SHOW_TEXT).nextNode();
          const text = document.createRange();
          text.selectNodeContents(words ?? label);
          return new Set([...text.getClientRects()].map(({ top }) => Math.round(top))).size;
        })
      );
      expect(lines).toEqual([1, 1, 1]);
      await page.getByRole('radio', { name: dark }).click();
      await expect(page.locator('html')).toHaveAttribute('data-scheme', 'dark');
    });
  }
}

// The menu's foot is pinned and only the links above it scroll, so a tall foot would hide them.
for (const { locale, menu, link } of [
  { locale: 'lv', menu: 'Izvēlne', link: 'Līgumi' },
  { locale: 'ru', menu: 'Меню', link: 'Договоры' },
]) {
  test(`on a phone held sideways the menu still shows a link (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 568, height: 320 });
    await page.goto(`/${locale}/contracts`);
    await waitForHydration(page);
    await page.getByRole('banner').getByRole('button', { name: menu }).click();
    await expect(page.getByRole('dialog').getByRole('link', { name: link })).toBeInViewport({
      ratio: 1,
    });
  });
}
