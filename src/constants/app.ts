/** The list of contracts, as a path below the locale: `/lv/contracts`. Until 2026-12-16 it was the home page. */
export const LIST_PATH = '/contracts';

/** The pages that search engines may list, as paths below the locale (`''` is the home page). */
export const PUBLIC_PATHS = ['', LIST_PATH, '/flags', '/about'];

/** The project's source, for the footer. */
export const REPO_URL = 'https://github.com/Kozlo/stop-corruption';

/** Where the data comes from, for the footer: the open data of the two registers. */
export const SOURCE_URLS = {
  iub: 'https://open.iub.gov.lv',
  register: 'https://data.gov.lv/dati/lv/organization/ur',
};

/** Where to report what a view leads to: the anti-corruption bureau's page on reporting, and the Competition Council's form. */
export const REPORT_URLS = {
  knab: 'https://www.knab.gov.lv/lv/ka-zinot-knab',
  competition: 'https://www.kp.gov.lv/lv/zinot-par-parkapumu',
};
