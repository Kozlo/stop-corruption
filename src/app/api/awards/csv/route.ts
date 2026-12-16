import { AWARDS_EXPORT_MAX } from '@/constants/awards';
import { awardsCsv, awardsCsvName } from '@/lib/awards-export';
import { exportLocale, parseAwardsQuery } from '@/lib/awards-query';
import { getDictionary } from '@/lib/i18n/get-dictionary';
import { getAwardRows } from '@/services/awards-export';

/**
 * The list's rows as a CSV file: the same filters and order as the list (its
 * address's parameters), the first `AWARDS_EXPORT_MAX` rows, headings in the
 * language of `lang=`. Read from the same cache as the list, so it is as fresh.
 */
export const GET = async (request: Request): Promise<Response> => {
  const { searchParams } = new URL(request.url);
  const query = { ...parseAwardsQuery(Object.fromEntries(searchParams)), page: 1 };
  const dictionary = await getDictionary(exportLocale({ lang: searchParams.get('lang') }));
  const rows = await getAwardRows({ query, limit: AWARDS_EXPORT_MAX });
  return new Response(awardsCsv({ rows, dictionary }), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${awardsCsvName({ query })}"`,
      'Cache-Control': 'public, max-age=300',
      'X-Robots-Tag': 'noindex',
    },
  });
};
