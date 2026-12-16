import type { HomeIconName } from '@/types/home';

/** Each icon as the path data of a 24 by 24 drawing in lines. */
const PATHS: Record<HomeIconName, string> = {
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM16.5 16.5 21 21',
  company:
    'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M2.5 21h19M8 8h3M8 12h3M8 16h3',
  follow: 'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12ZM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
  views: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM15.5 8.5l-2 5-5 2 2-5Z',
  export: 'M12 3v12M7 10l5 5 5-5M4 20h16',
  explained:
    'M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5ZM5 20.5A2.5 2.5 0 0 0 7.5 23H19v-5M9 7.5h6M9 11h4',
  apart:
    'M3 5.5A1.5 1.5 0 0 1 4.5 4h5A1.5 1.5 0 0 1 11 5.5v9A1.5 1.5 0 0 1 9.5 16h-5A1.5 1.5 0 0 1 3 14.5ZM13 9.5A1.5 1.5 0 0 1 14.5 8h5A1.5 1.5 0 0 1 21 9.5v9a1.5 1.5 0 0 1-1.5 1.5h-5a1.5 1.5 0 0 1-1.5-1.5ZM5.5 8h3M5.5 11h3M15.5 12h3M15.5 15h3',
  pattern: 'M3 20h18M4 16l5-5 4 3 7-8M17 6h3v3',
  again: 'M20 12a8 8 0 1 1-2.34-5.66M20 4v5h-5',
  verdict: 'M12 4v16M8 20h8M5 7h14M5 7l-3 6a3 3 0 0 0 6 0ZM19 7l-3 6a3 3 0 0 0 6 0Z',
  persons: 'M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6ZM9 12l2 2 4-4',
  open: 'M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14',
};

/** A small line drawing for a feature's tile. Decorative: the feature's title says what it is. */
export const HomeIcon = ({ name }: { name: HomeIconName }) => (
  <svg
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
    data-icon={name}
  >
    <path d={PATHS[name]} />
  </svg>
);
