import { Stack, VisuallyHidden } from '@nativefirst/ui';

/**
 * The site's mark: a P that is a raised flag, for the site's name and for what it does (it raises
 * red flags over contracts). Its colours are the brand's own and the same in both schemes
 * (`sc-logo` in `globals.css`). The same drawing is the tab's icon (`src/app/icon.svg`,
 * `favicon.ico`, `apple-icon.png`): change them together. In the header the mark stands alone, a
 * little larger (`markOnly`), and in the footer the name is beside it. The mark is decorative: the
 * name, seen or not, is the link's text.
 */
export const SiteLogo = ({ name, markOnly = false }: { name: string; markOnly?: boolean }) => {
  const size = markOnly ? 40 : 32;
  return (
    <Stack direction="row" gap="sm" align="center" as="span">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect className="sc-logo__tile" width="32" height="32" rx="8" />
        <rect className="sc-logo__pole" x="7.5" y="5.5" width="4" height="21" rx="2" />
        <path className="sc-logo__flag" d="M13 5.5h5.6a6.75 6.75 0 0 1 0 13.5H13z" />
      </svg>
      {markOnly ? <VisuallyHidden>{name}</VisuallyHidden> : name}
    </Stack>
  );
};
