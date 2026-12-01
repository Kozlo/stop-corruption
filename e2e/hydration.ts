import type { Page } from '@playwright/test';

/**
 * Waits until React has hydrated the page. Keys pressed before that are lost
 * (the menu does not open, a form is sent as a page load). React puts a
 * `__reactProps$…` key on every DOM node it has hydrated, and nothing else does.
 */
export const waitForHydration = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => {
    const button = document.querySelector('button');
    return button !== null && Object.keys(button).some((key) => key.startsWith('__reactProps'));
  });
};
