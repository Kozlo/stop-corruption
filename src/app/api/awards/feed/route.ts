import { AWARDS_FEED_SIZE } from '@/constants/awards';
import { awardsFeed } from '@/lib/awards-export';
import { EXPORT_HEADERS, movedResponse, readExportRequest } from '@/lib/awards-export-request';
import { awardsQueryToParams, exportHref } from '@/lib/awards-query';
import { env } from '@/lib/env';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { getAwardRows } from '@/services/awards-export';
import { buildQueryString } from '@/utils/build-query-string';
import { listPath } from '@/utils/list-href';

const HEADERS = {
  'Content-Type': 'application/atom+xml; charset=utf-8',
  'Cache-Control': 'public, max-age=900',
  ...EXPORT_HEADERS,
};

/**
 * The newest rows of a filter set as an Atom feed, for a feed reader: no account,
 * nothing stored about who reads it. The filters are the list's (its address's
 * parameters), the order is always newest decision first, and `lang=` picks the
 * language. Read from the same cache as the list.
 */
export const GET = async (request: Request): Promise<Response> => {
  const { query, locale, movedTo } = readExportRequest({ kind: 'feed', request });
  if (movedTo !== null) return movedResponse({ to: movedTo });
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
  return new Response(xml, { headers: HEADERS });
};

/** The headers of `GET`. No rows are read (without this, Next answers with `GET`, its body dropped). */
export const HEAD = (request: Request): Response => {
  const { movedTo } = readExportRequest({ kind: 'feed', request });
  return movedTo === null
    ? new Response(null, { headers: HEADERS })
    : movedResponse({ to: movedTo });
};
