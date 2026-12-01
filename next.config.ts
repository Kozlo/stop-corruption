import type { NextConfig } from 'next';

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
  env: {
    AWARDS_SOURCE: usesFixtures ? 'e2e-fixtures' : '',
  },
  redirects: async () =>
    // The old app's one page was /data.
    ['lv', 'en', 'ru'].map((locale) => ({
      source: `/${locale}/data`,
      destination: `/${locale}`,
      permanent: true,
    })),
};

export default config;
