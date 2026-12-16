import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';

export default function robots(): MetadataRoute.Robots {
  return {
    // The view of one company or one buyer is the list with one more filter: tens of thousands of
    // addresses in three languages, each a cold query, and none of them worth indexing. `*` also
    // matches `&`, so the first pattern covers `?x=1&winnerId=`. The CSV download and the feeds
    // under `/api/` are one cold query each, for people and feed readers, not for search.
    rules: { userAgent: '*', allow: '/', disallow: ['/*?*winnerId=', '/*?*authorityId=', '/api/'] },
    sitemap: `${env.SITE_URL}/sitemap.xml`,
  };
}
