import { AWARDS_CACHE_TAG } from '@/constants/awards';
import { EXPORT_CDN_CACHE } from '@/constants/award-export';
import { exportHref, exportLocale, feedQuery, parseAwardsQuery } from '@/lib/awards-query';
import type { Locale } from '@/lib/i18n/locales';
import type { AwardsQuery } from '@/types/award';

/** The parameters of an address decoded and in one order, so only what they say is compared. */
const said = (search: string): string => {
  const params = new URLSearchParams(search);
  params.sort();
  return params.toString();
};

/**
 * What an address of the CSV download or the feed asks for, and the canonical
 * address (`exportHref`, what the site's own links are) when this one says it in
 * another way: a parameter that is unknown, repeated, a default or not a value,
 * no language, an order on a feed. `movedTo` is null for a canonical address.
 *
 * The order of the parameters and how a character is encoded are not looked at:
 * what stands between a client and this code may write either differently. The
 * canonical address reads back as itself, so there is one redirect at most.
 */
export const readExportRequest = ({
  kind,
  request,
}: {
  kind: 'csv' | 'feed';
  request: Request;
}): { query: AwardsQuery; locale: Locale; movedTo: string | null } => {
  const { search, searchParams } = new URL(request.url);
  const locale = exportLocale({ lang: searchParams.get('lang') });
  // The first of a repeated parameter counts, as on the list: written last, it stays.
  const parsed = parseAwardsQuery(Object.fromEntries([...searchParams].reverse()));
  const query = kind === 'feed' ? feedQuery(parsed) : { ...parsed, page: 1 };
  const href = exportHref({ kind, query, locale });
  const canonical = href.slice(href.indexOf('?'));
  return { query, locale, movedTo: said(search) === said(canonical) ? null : href };
};

/**
 * To the canonical address, for now and not for good: a parameter added to the
 * list later is not one a browser already knows to leave out.
 */
export const movedResponse = ({ to }: { to: string }): Response =>
  new Response(null, { status: 307, headers: { Location: to } });

/**
 * What both answers carry beside their own `Cache-Control`, which is for the
 * browser or the feed reader. The first is for Vercel's CDN alone (it takes the
 * header off): the answer to one address is served from there. The tag is the one
 * the daily import expires, so the CDN's copies are renewed after it as the pages
 * are. Only a finished answer has these; an error or a redirect has neither.
 */
export const EXPORT_HEADERS = {
  'Vercel-CDN-Cache-Control': EXPORT_CDN_CACHE,
  'Vercel-Cache-Tag': AWARDS_CACHE_TAG,
  'X-Robots-Tag': 'noindex',
};
