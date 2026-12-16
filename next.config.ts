import type { NextConfig } from 'next';
import { LOCALES } from './src/lib/i18n/locales';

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
};

export default config;
