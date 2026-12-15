import { Stack } from '@nativefirst/ui';

/**
 * The site's mark and name: a magnifier over a euro sign (public money looked into closely), on a
 * tile in the main button's colours, so it follows the theme and the scheme. The mark is
 * decorative: the name beside it is the link's text.
 */
export const SiteLogo = ({ name }: { name: string }) => (
  <Stack direction="row" gap="sm" align="center" as="span">
    <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="8" fill="var(--ds-color-action-primary-bg)" />
      <g fill="none" stroke="var(--ds-color-action-primary-fg)" strokeLinecap="round">
        <circle cx="14" cy="14" r="7.5" strokeWidth="2.6" />
        <path d="M19.6 19.6 25 25" strokeWidth="3.4" />
        <path d="M16.6 10.9a4 4 0 1 0 0 6.2" strokeWidth="1.6" />
        <path d="M9.4 13h5M9.4 15.2h5" strokeWidth="1.4" />
      </g>
    </svg>
    {name}
  </Stack>
);
