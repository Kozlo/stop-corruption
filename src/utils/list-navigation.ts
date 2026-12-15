/** The parameters that say whose list it is: a change of either is another page, read from its top. */
const ENTITY_PARAMS = ['winnerId', 'authorityId'];

export interface ListNavigation {
  /** The path and query to push. */
  href: string;
  /** Whether to scroll to the top: only when the list becomes another company's or buyer's. */
  scroll: boolean;
}

/**
 * Whether a link the visitor follows is another view of the same list (a sort, a page, a
 * company's or a buyer's contracts, "Clear") that the page can load in place, and if so where to
 * and whether to scroll. A link to another path or another site is left to the browser: `null`.
 */
export const listNavigation = ({
  href,
  current,
  basePath,
}: {
  /** The link's address, as the browser resolved it. */
  href: string;
  /** The page's own address. */
  current: string;
  basePath: string;
}): ListNavigation | null => {
  const target = new URL(href, current);
  const here = new URL(current);
  if (target.origin !== here.origin || target.pathname !== basePath) return null;
  const scroll = ENTITY_PARAMS.some(
    (name) => target.searchParams.get(name) !== here.searchParams.get(name)
  );
  return { href: `${target.pathname}${target.search}`, scroll };
};
