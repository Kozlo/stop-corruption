import { NextResponse, type NextRequest } from 'next/server';
import { isLocale } from '@/lib/i18n/locales';
import { negotiateLocale } from '@/lib/i18n/negotiate-locale';

// Next.js calls the proxy as `(request)` and loads it by its default export.
export default function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const first = pathname.split('/')[1] ?? '';
  if (isLocale(first)) return NextResponse.next();

  const locale = negotiateLocale({ header: request.headers.get('accept-language') });
  const target = request.nextUrl.clone();
  target.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(target);
}

export const config = {
  // Not Next's own files, not route handlers under /api (they have no language
  // and would be redirected to a page that does not exist), and not files with
  // an extension (favicon.ico, robots.txt). A page named `apiary` is still matched.
  matcher: ['/((?!_next|api(?:/|$)|.*\\..*).*)'],
};
