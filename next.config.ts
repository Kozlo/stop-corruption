import { createHash } from 'node:crypto';
import type { NextConfig } from 'next';
import { securityHeaders, type CspSources } from '@nativefirst/kit/server';
import { toCss } from '@nativefirst/ui/tokens';
import { LOCALES } from './src/lib/i18n/locales';
import { SITE_SCHEME, siteTheme } from './src/lib/site-theme';

/**
 * The browser checks run with no database: they build with
 * `AWARDS_SOURCE=e2e-fixtures`, and `listAwards` then answers with made-up
 * rows (`src/services/awards.ts`). The value is written into the build here,
 * and only this exact value is kept: in any other build the variable is the
 * empty string, the branch that reads the rows is dropped, and a variable set
 * later, on a server, changes nothing.
 */
const usesFixtures = process.env.AWARDS_SOURCE === 'e2e-fixtures';

// Vercel sets VERCEL in every build. A build there with the made-up rows would
// publish them as the site's data, so it stops instead.
if (usesFixtures && process.env.VERCEL) {
  throw new Error(
    'AWARDS_SOURCE=e2e-fixtures makes the build list made-up rows, for the browser checks only. Remove it from this Vercel project: a deployed build must read the database.'
  );
}

const development = process.env.NODE_ENV === 'development';

// The design system writes the theme's variables into one inline `<style>` element
// (`UiProvider`). Its hash lets that element in, and no other.
const themeStyleHash = `'sha256-${createHash('sha256')
  .update(toCss({ theme: siteTheme, scheme: SITE_SCHEME }))
  .digest('base64')}'`;

// What the app adds to the kit's content policy (`node_modules/@nativefirst/kit/AGENTS.md`,
// "Security headers"), which otherwise allows this site only. Another host is added here by
// name, under its directive: a font host in 'font-src', a script's in 'script-src' and the
// address it sends to in 'connect-src'.
const APP_SOURCES: CspSources = {
  // Next writes inline scripts into every prerendered page; they differ per page and per build,
  // so no list of hashes names them, and a nonce would make every page render on demand.
  'script-src': ["'unsafe-inline'"],
  // The design system's components set CSS variables in `style` attributes.
  'style-src-attr': ["'unsafe-inline'"],
};

// Production: the theme's `<style>` and no other inline style element.
const PRODUCTION_SOURCES: CspSources = { 'style-src-elem': [themeStyleHash] };

// Development only: React rebuilds server error stacks with eval, and the dev server writes
// `<style>` elements of its own (beside a hash, browsers ignore 'unsafe-inline').
const DEVELOPMENT_SOURCES: CspSources = {
  'script-src': ["'unsafe-eval'"],
  'style-src-elem': ["'unsafe-inline'"],
};

const RESPONSE_HEADERS = securityHeaders({
  contentSecurityPolicy: {
    allow: [APP_SOURCES, development ? DEVELOPMENT_SOURCES : PRODUCTION_SOURCES],
    // The dev server speaks http only, and a phone opens it by the machine's address.
    upgradeInsecureRequests: !development,
  },
  // Over https://localhost it would bind every port of localhost, for every project.
  ...(development ? { strictTransportSecurity: false as const } : {}),
});

const config: NextConfig = {
  reactStrictMode: true,
  // Cache Components with Partial Prefetching (docs: app/api-reference/config/next-config-js/
  // cacheComponents): every page is prerendered as a static shell, and what is read at
  // request time streams in behind `Suspense`. `AGENTS.md` ("Cache Components") says how a
  // page that reads data is written. Neither `dynamicParams` nor a `runtime` export is allowed.
  cacheComponents: true,
  partialPrefetching: true,
  env: {
    AWARDS_SOURCE: usesFixtures ? 'e2e-fixtures' : '',
  },
  redirects: async () =>
    // The old app's one page was /data; the list is /contracts (src/constants/app.ts, LIST_PATH).
    ['lv', 'en', 'ru'].map((locale) => ({
      source: `/${locale}/data`,
      destination: `/${locale}/contracts`,
      permanent: true,
    })),
  // A path with a dot skips the proxy (src/proxy.ts), and one whose first segment is no
  // language would be rendered on demand and kept by Next, one entry for each address anyone
  // asks for. This rewrite runs after the files of `public/` and the static routes are checked
  // and before the dynamic routes (docs: next-config-js/rewrites, "The order Next.js routes are
  // checked is": step 5 static files, step 6 `afterFiles`, step 7 dynamic routes), and sends every
  // such path to one route that answers 404, so they share one entry. `_next` and `api` (the
  // daily import is `/api/import`) are left out. This app has no dynamic route outside
  // `[locale]`; one added (`app/[slug]`, `app/.well-known/[name]`) needs its first segment
  // in the lookahead below, or it is answered 404 from here.
  rewrites: async () => ({
    afterFiles: [
      {
        // The lookahead sees the rest of the path (`en/x`), so a language is followed by `/` or the end.
        source: `/:first((?!(?:${LOCALES.join('|')}|_next|api)(?:/|$))[^/]+)/:rest*`,
        destination: '/unknown-address',
      },
    ],
    beforeFiles: [],
    fallback: [],
  }),
  // Pages, the not-found pages, the downloads, Next's own files and the proxy's redirects. Next
  // sends none with a redirect of this file (`redirects`) or for a slash at the end.
  headers: async () => [{ source: '/:path*', headers: RESPONSE_HEADERS }],
};

export default config;
