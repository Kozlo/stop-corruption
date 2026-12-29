import type { MetadataRoute } from 'next';
import { LIST_PATH } from '@/constants/app';
import { env } from '@/lib/env';

/** The robots that draw the preview of a link someone shares. They read that one page, for that link. */
const PREVIEW_AGENTS = [
  'facebookexternalhit',
  'Twitterbot',
  'LinkedInBot',
  'Slackbot',
  'WhatsApp',
  'TelegramBot',
  'Discordbot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    // The plain list is for search; the list with a query (a filter, an order, a later page) is
    // the same rows again under any number of addresses in three languages, each a cold query, and
    // none of them worth indexing. The two ids are named as well for the addresses the list had
    // before it moved to `/contracts` (`/lv?winnerId=`): `*` also matches `&`, so a pattern covers
    // `?x=1&winnerId=`. The CSV download and the feeds under `/api/` are one cold query each, for
    // people and feed readers, not for search. A shared link to a company's or a buyer's page is
    // to show its name, so the robots that draw previews may read it.
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [`/*${LIST_PATH}?`, '/*?*winnerId=', '/*?*authorityId=', '/api/'],
      },
      { userAgent: PREVIEW_AGENTS, allow: '/', disallow: '/api/' },
    ],
    sitemap: `${env.SITE_URL}/sitemap.xml`,
  };
}
