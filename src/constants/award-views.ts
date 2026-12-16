/** The ready-made views of the list, in the order the page "Where to look" shows them. */
export const AWARD_VIEW_IDS = [
  'single',
  'repeat',
  'limit',
  'split',
  'young-single',
  'direct',
  'young',
  'turnover',
] as const;

/** From the best tested to the least: see `docs/RESEARCH.md`, sections 2 and 3. */
export const VIEW_STRENGTHS = ['tested', 'mixed', 'study', 'pattern', 'context'] as const;
