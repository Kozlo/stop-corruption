import type { MetadataRoute } from 'next';
import { PUBLIC_PATHS } from '@/constants/app';
import { env } from '@/lib/env';
import { LOCALES } from '@/lib/i18n/locales';
import { languageAlternates } from '@/lib/page-metadata';

/** Every public page in every language, each with its address in the others. */
export default function sitemap(): MetadataRoute.Sitemap {
  const absolute = (path: string) => new URL(path, env.SITE_URL).toString();
  return PUBLIC_PATHS.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: absolute(`/${locale}${path}`),
      alternates: {
        languages: Object.fromEntries(
          Object.entries(languageAlternates({ path })).map(([code, target]) => [
            code,
            absolute(target),
          ])
        ),
      },
    }))
  );
}
