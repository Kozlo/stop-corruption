import { Stack } from '@nativefirst/ui';

/**
 * The site's mark and name. The mark is the rows of a list with a lens on the middle one: the
 * contracts, one of them looked into closely. It sits on a tile in the main button's colours,
 * so it follows the theme and the scheme; the outer rows are fainter, so the lens and its row
 * lead. The same drawing, in fixed colours, is the tab's icon (`src/app/icon.svg`). The mark is
 * decorative: the name beside it is the link's text. A name that is an address
 * ("Pretkorupciju.lv") shows its ending quieter, so the word leads.
 */
export const SiteLogo = ({ name }: { name: string }) => {
  const dot = name.lastIndexOf('.');
  return (
    <Stack direction="row" gap="sm" align="center" as="span">
      <svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect width="32" height="32" rx="8" fill="var(--ds-color-action-primary-bg)" />
        <g
          fill="none"
          stroke="var(--ds-color-action-primary-fg)"
          strokeLinecap="round"
          strokeWidth="2.5"
        >
          <path d="M8 9.5h16M8 22.5h7" opacity="0.55" />
          <path d="M8 16h5" />
          <circle cx="18.5" cy="16" r="4.75" />
          <path d="m22 19.5 2.75 2.75" strokeWidth="2.75" />
        </g>
      </svg>
      {dot > 0 ? (
        <span>
          {name.slice(0, dot)}
          <span className="sc-logo-ending">{name.slice(dot)}</span>
        </span>
      ) : (
        name
      )}
    </Stack>
  );
};
