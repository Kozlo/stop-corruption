import { NextResponse, type NextRequest } from 'next/server';
import { LIST_PATH } from '@/constants/app';
import { isLocale } from '@/lib/i18n/locales';
import { negotiateLocale } from '@/lib/i18n/negotiate-locale';

/**
 * Until 2026-12-16 the home page was the list, so a link to a filtered list, a company's or a
 * buyer's contracts was the home page with a query (`/lv?winnerId=…`). The home page has no
 * query of its own: a home address with one goes to the list, with the query kept.
 */
const isOldListAddress = ({ pathname, search }: { pathname: string; search: string }) =>
  search !== '' && pathname.split('/').filter(Boolean).length <= 1;

/**
 * The list of one company or one buyer (`/lv/contracts?winnerId=…`) is drawn by a route of its own,
 * `contracts/of`, so that its title can be the name (see its `page.tsx`). The address stays the
 * list's, and the route's own path is no address: it goes to the list.
 */
const ENTITY_ROUTE = `${LIST_PATH}/of`;

const withLanguage = ({ request, locale }: { request: NextRequest; locale: string }) => {
  const target = request.nextUrl.clone();
  const { pathname, searchParams } = target;
  if (pathname === `/${locale}${ENTITY_ROUTE}`) {
    target.pathname = `/${locale}${LIST_PATH}`;
    return NextResponse.redirect(target);
  }
  const ofOne = searchParams.has('winnerId') || searchParams.has('authorityId');
  if (pathname !== `/${locale}${LIST_PATH}` || !ofOne) return NextResponse.next();
  target.pathname = `/${locale}${ENTITY_ROUTE}`;
  return NextResponse.rewrite(target);
};

// Next.js calls the proxy as `(request)` and loads it by its default export.
export default function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split('/')[1] ?? '';
  const known = isLocale(first);
  const oldList = isOldListAddress({ pathname, search }) && (known || first === '');
  if (known && !oldList) return withLanguage({ request, locale: first });

  const locale = known
    ? first
    : negotiateLocale({ header: request.headers.get('accept-language') });
  const target = request.nextUrl.clone();
  if (oldList) {
    target.pathname = `/${locale}${LIST_PATH}`;
    // For good when the language is in the address; for now when it was chosen from the browser.
    return NextResponse.redirect(target, known ? 308 : 307);
  }
  target.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(target);
}

export const config = {
  // Not Next's own files, not route handlers under /api (they have no language
  // and would be redirected to a page that does not exist), and not a path with a dot in it:
  // a file (favicon.ico, robots.txt, a file of `public/`) is served as it is. A path with a
  // dot that no file answers, and whose first segment is no language, is rewritten to one 404
  // address by `next.config.ts` (`rewrites`). A page named `apiary` is still matched.
  matcher: ['/((?!_next|api(?:/|$)|.*\\..*).*)'],
};
