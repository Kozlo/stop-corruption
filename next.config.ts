import type { NextConfig } from 'next';

/**
 * The browser checks run with no database: they build with
 * `AWARDS_SOURCE=e2e-fixtures`, and `listAwards` then answers with made-up
 * rows (`src/services/awards.ts`). The value is written into the build here,
 * and only this exact value is kept: in any other build the variable is the
 * empty string, the branch that reads the rows is dropped, and a variable set
 * later, on a server, changes nothing.
 */
const config: NextConfig = {
  reactStrictMode: true,
  env: {
    AWARDS_SOURCE: process.env.AWARDS_SOURCE === 'e2e-fixtures' ? 'e2e-fixtures' : '',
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
