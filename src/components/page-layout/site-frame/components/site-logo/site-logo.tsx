import { Stack, VisuallyHidden } from '@nativefirst/ui';

/**
 * The site's mark: a hawk's glare, for a site that watches how public money is spent. Its colours
 * are the brand's own and the same in both schemes (`sc-logo` in `globals.css`). The same drawing
 * is the tab's icon (`src/app/icon.svg`, `favicon.ico`, `apple-icon.png`): change them together. In
 * the header the mark stands alone, a little larger (`markOnly`), and in the footer the name is
 * beside it. The mark is decorative: the name, seen or not, is the link's text.
 */
export const SiteLogo = ({ name, markOnly = false }: { name: string; markOnly?: boolean }) => {
  const size = markOnly ? 40 : 32;
  return (
    <Stack direction="row" gap="sm" align="center" as="span">
      <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <rect className="sc-logo__tile" x="0.5" y="0.5" width="31" height="31" rx="7.5" />
        <path
          className="sc-logo__eyes"
          d="M4.5 14.4l8.1 4.3c-1 3-3.4 3.8-5.4 2.3-1.7-1.3-2.6-3.7-2.7-6.6zm23 0-8.1 4.3c1 3 3.4 3.8 5.4 2.3 1.7-1.3 2.6-3.7 2.7-6.6z"
        />
        <path
          className="sc-logo__face"
          d="M2.8 5.2 16 12.8l13.2-7.6L28 12.2 19.1 17h-6.2L4 12.2zM13.9 18.5h4.2l1.7 4L16 29.5l-3.8-7z"
        />
      </svg>
      {markOnly ? <VisuallyHidden>{name}</VisuallyHidden> : name}
    </Stack>
  );
};
