import { AWARDS_EXPORT_MAX } from '@/constants/awards';
import { awardsCsv, awardsCsvName } from '@/lib/awards-export';
import { EXPORT_HEADERS, movedResponse, readExportRequest } from '@/lib/awards-export-request';
import { getCpvNames } from '@/lib/cpv/cpv-names';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { getAwardRows } from '@/services/awards-export';
import type { AwardsQuery } from '@/types/award';

const headersOf = ({ query }: { query: AwardsQuery }) => ({
  'Content-Type': 'text/csv; charset=utf-8',
  'Content-Disposition': `attachment; filename="${awardsCsvName({ query })}"`,
  'Cache-Control': 'public, max-age=300',
  ...EXPORT_HEADERS,
});

/**
 * The list's rows as a CSV file: the same filters and order as the list (its
 * address's parameters), the first `AWARDS_EXPORT_MAX` rows, headings in the
 * language of `lang=`. Read from the same cache as the list, so it is as fresh.
 */
export const GET = async (request: Request): Promise<Response> => {
  const { query, locale, movedTo } = readExportRequest({ kind: 'csv', request });
  if (movedTo !== null) return movedResponse({ to: movedTo });
  const [dictionary, cpvNames, rows] = await Promise.all([
    getDictionary(locale),
    getCpvNames(locale),
    getAwardRows({ query, limit: AWARDS_EXPORT_MAX }),
  ]);
  return new Response(awardsCsv({ rows, dictionary, cpvNames }), { headers: headersOf({ query }) });
};

/** The headers of `GET`. No rows are read (without this, Next answers with `GET`, its body dropped). */
export const HEAD = (request: Request): Response => {
  const { query, movedTo } = readExportRequest({ kind: 'csv', request });
  if (movedTo !== null) return movedResponse({ to: movedTo });
  return new Response(null, { headers: headersOf({ query }) });
};
