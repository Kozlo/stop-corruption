/** The icons of the home page's feature tiles. */
export type HomeIconName =
  | 'search'
  | 'company'
  | 'follow'
  | 'views'
  | 'export'
  | 'explained'
  | 'apart'
  | 'pattern'
  | 'again'
  | 'verdict'
  | 'persons'
  | 'open';

/** The figures the home page shows of the list, as the database has them now. */
export interface HomeFigureValues {
  contracts: number;
  /** Competitions with one tender: the count of the view `single`. */
  single: number;
  /** Small purchases at the limit: the count of the view `limit`. */
  limit: number;
  /** The last day imported, `yyyy-mm-dd`, or `null` before the first import. */
  importedDay: string | null;
}
