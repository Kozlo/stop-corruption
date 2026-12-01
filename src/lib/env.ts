import 'server-only';
import { z } from 'zod';

const DEVELOPMENT_SITE_URL = 'http://localhost:3000';

const schema = z.object({
  /** The address the site is served from: `metadataBase`, the sitemap, canonical links. */
  SITE_URL: z.url({
    protocol: /^https?$/,
    error: (issue) =>
      issue.input === undefined
        ? 'is required in production (on Vercel, VERCEL_PROJECT_PRODUCTION_URL is used when it is not set)'
        : 'must be an http or https address',
  }),
  /**
   * The Postgres address. Optional at start, so a build needs none; a page or
   * route that reads the database asks for it with `requireEnv` and fails
   * there with its name. A value that is set must be a Postgres address.
   */
  DATABASE_URL: z
    .url({ protocol: /^postgres(ql)?$/, error: 'must be a postgres:// or postgresql:// address' })
    .optional(),
  /** What the import's caller sends as `Authorization: Bearer …`. Unset: the import refuses everyone. */
  CRON_SECRET: z.string().min(16, { error: 'must be at least 16 characters' }).optional(),
});

type Source = Record<string, string | undefined>;

/**
 * `SITE_URL`, else on Vercel the project's production domain (the system
 * variable has no `https://` in it: Vercel's "System environment variables"
 * page, "A production domain name of the project", read 2026-12-01), else a
 * localhost address when not in production. An empty value counts as unset.
 */
const resolveSiteUrl = (source: Source): string | undefined => {
  if (source.SITE_URL) return source.SITE_URL;
  if (source.VERCEL_PROJECT_PRODUCTION_URL)
    return `https://${source.VERCEL_PROJECT_PRODUCTION_URL}`;
  return source.NODE_ENV === 'production' ? undefined : DEVELOPMENT_SITE_URL;
};

/** An empty value counts as unset, as it does for SITE_URL. */
const optional = (value: string | undefined): string | undefined => value || undefined;

const describeProblems = (error: z.ZodError): string =>
  error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`).join('; ');

/** Checks `process.env` once; a wrong variable stops the app with its name in the message. */
const readEnv = (): z.infer<typeof schema> => {
  const result = schema.safeParse({
    SITE_URL: resolveSiteUrl(process.env),
    DATABASE_URL: optional(process.env.DATABASE_URL),
    CRON_SECRET: optional(process.env.CRON_SECRET),
  });
  if (!result.success) {
    throw new Error(`Invalid environment variable. ${describeProblems(result.error)}`);
  }
  return result.data;
};

export const env = readEnv();

type RunTimeVariable = 'DATABASE_URL' | 'CRON_SECRET';

/** A variable only some requests need, checked when one of them asks for it. */
export const requireEnv = ({ name }: { name: RunTimeVariable }): string => {
  const value = env[name];
  if (value === undefined) throw new Error(`Missing environment variable. ${name} is not set`);
  return value;
};
