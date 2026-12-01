/** `/en/items` with `lv` in place of its first segment: `/lv/items`. */
export const replaceFirstSegment = ({
  pathname,
  segment,
}: {
  pathname: string;
  segment: string;
}): string => {
  const [, , ...rest] = pathname.split('/');
  return ['', segment, ...rest].join('/');
};

/**
 * Of `hrefs`, the longest one that `pathname` is, or is below. The `rootHref`
 * (the home page) is only ever matched exactly: every path is below it.
 */
export const findCurrentHref = ({
  pathname,
  hrefs,
  rootHref,
}: {
  pathname: string;
  hrefs: string[];
  rootHref: string;
}): string | undefined =>
  hrefs
    .filter((href) => pathname === href || (href !== rootHref && pathname.startsWith(`${href}/`)))
    .sort((first, second) => second.length - first.length)[0];
