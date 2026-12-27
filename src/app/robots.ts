import type { MetadataRoute } from 'next';
import { LIST_PATH } from '@/constants/app';
import { env } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  return {
    // The plain list is for search; the list with a query (a filter, an order, a later page) is
    // the same rows again under any number of addresses in three languages, each a cold query, and
    // none of them worth indexing. The two ids are named as well for the addresses the list had
    // before it moved to `/contracts` (`/lv?winnerId=`): `*` also matches `&`, so a pattern covers
    // `?x=1&winnerId=`. The CSV download and the feeds under `/api/` are one cold query each, for
    // people and feed readers, not for search.
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [`/*${LIST_PATH}?`, '/*?*winnerId=', '/*?*authorityId=', '/api/'],
    },
    sitemap: `${env.SITE_URL}/sitemap.xml`,
  };
}
