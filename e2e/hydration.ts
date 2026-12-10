import type { Page } from '@playwright/test';

/**
 * Waits until React has hydrated the list's filter form: the form has its own submit handler.
 * Keys pressed or a form sent before that are lost (the form is sent as a page load). The
 * header and its menu button hydrate before the list, which streams in behind `loading.tsx`
 * and hydrates on its own, so a button elsewhere on the page says nothing about the form.
 * React puts a `__reactProps$…` key, holding the element's props, on every DOM node it has
 * hydrated, and nothing else does.
 */
export const waitForHydration = async (page: Page): Promise<void> => {
  await page.waitForFunction(() => {
    const form = document.querySelector('form');
    if (form === null) return false;
    return Object.entries(form).some(
      ([key, props]) =>
        key.startsWith('__reactProps') &&
        typeof props === 'object' &&
        props !== null &&
        typeof Reflect.get(props, 'onSubmit') === 'function'
    );
  });
};

/**
 * Stops the app's script files (and only those): the page is shown and styled but never
 * hydrated. Its stylesheets live in the same folder and still arrive, so the page keeps its
 * look. (With script switched off altogether the list is not shown at all: it streams in
 * behind `loading.tsx`, and the stream's own inline script is what puts it in place.)
 */
export const blockScripts = async (page: Page): Promise<void> => {
  await page.route('**/_next/static/**', (route) =>
    route.request().resourceType() === 'script' ? route.abort() : route.continue()
  );
};
