import { AWARDS_FEED_SIZE } from '@/constants/awards';
import { awardsFeed } from '@/lib/awards-export';
import {
  awardsQueryToParams,
  exportHref,
  exportLocale,
  feedQuery,
  parseAwardsQuery,
} from '@/lib/awards-query';
import { env } from '@/lib/env';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { getAwardRows } from '@/services/awards-export';
import { buildQueryString } from '@/utils/build-query-string';
import { listPath } from '@/utils/list-href';

/**
 * The newest rows of a filter set as an Atom feed, for a feed reader: no account,
 * nothing stored about who reads it. The filters are the list's (its address's
 * parameters), the order is always newest decision first, and `lang=` picks the
 * language. Read from the same cache as the list.
 */
export const GET = async (request: Request): Promise<Response> => {
  const { searchParams } = new URL(request.url);
  const locale = exportLocale({ lang: searchParams.get('lang') });
  const query = feedQuery(parseAwardsQuery(Object.fromEntries(searchParams)));
  const dictionary = await getDictionary(locale);
  const rows = await getAwardRows({ query, limit: AWARDS_FEED_SIZE });
  const pageHref = `${env.SITE_URL}${listPath({ locale })}${buildQueryString({ params: awardsQueryToParams(query) })}`;
  const xml = awardsFeed({
    rows,
    dictionary,
    locale,
    query,
    selfHref: `${env.SITE_URL}${exportHref({ kind: 'feed', query, locale })}`,
    pageHref,
  });
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=900',
      'X-Robots-Tag': 'noindex',
    },
  });
};
