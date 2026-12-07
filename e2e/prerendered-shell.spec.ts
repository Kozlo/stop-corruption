import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { publicPages } from './pages';

// Cache Components makes the build fail when a page reads data that is neither
// cached nor behind `Suspense`. It does not fail when a page opts out
// (`export const instant = false`) or reads on request on purpose, and then the
// page has no static shell: every visit waits for the server. This reads what
// `yarn build` wrote (the checks run against that build) and fails for such a page.
const DIST = join(process.cwd(), process.env.NEXT_DIST_DIR ?? '.next');

type Manifest = { routes: Record<string, { renderingMode?: string }> };

const manifest = JSON.parse(
  readFileSync(join(DIST, 'prerender-manifest.json'), 'utf8')
) as Manifest;

// What a shell holds depends on where the page's data sits: `/items` reads its list behind
// `loading.tsx`, so its shell is the layout and the skeleton; a page with no request-time part
// has its title in the shell. Either way the layout (the `<html lang>` and the header, which
// need the language) is there, and it is what an `instant = false` on the layout or a
// request-time read in it takes away. `instant = false` on a page that has a `loading.tsx`
// keeps the shell, so that is not a state this test can or needs to catch.
for (const { locale, path } of publicPages()) {
  test(`${path} is prerendered: its shell holds the layout, and the page or its skeleton`, () => {
    const route = manifest.routes[path];
    expect(route, `${path} is not prerendered`).toBeDefined();
    expect(['STATIC', 'PARTIALLY_STATIC']).toContain(route?.renderingMode);

    const shell = readFileSync(join(DIST, 'server', 'app', `${path}.html`), 'utf8');
    expect(shell).toContain(`<html lang="${locale}"`);
    expect(shell).toContain('<header');
    expect(shell).toMatch(/<h1[\s>]|ds-page-skeleton/);
  });
}

// The list's title and description are in the shell, so a crawler that does not run the stream
// still has them. Reading `searchParams` in `generateMetadata` once took them out.
for (const { path } of publicPages()) {
  test(`${path} holds its title and description in the shell`, () => {
    const shell = readFileSync(join(DIST, 'server', 'app', `${path}.html`), 'utf8');
    expect(shell).toMatch(/<title>[^<]+<\/title>/);
    expect(shell).toMatch(/<meta name="description" content="[^"]+"/);
  });
}
