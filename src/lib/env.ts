import 'server-only';
import { z } from 'zod';

const DEVELOPMENT_SITE_URL = 'http://localhost:3000';

/** Checked when the module loads: a wrong value stops the server at start. */
const schema = z.object({
  /** The address the site is served from: `metadataBase`, the sitemap, canonical links. */
  SITE_URL: z.url({
    protocol: /^https?$/,
    error: (issue) =>
      issue.input === undefined
        ? 'is required in production (on Vercel, VERCEL_PROJECT_PRODUCTION_URL is used when it is not set)'
        : 'must be an http or https address',
  }),
});

/**
 * Checked only when a request asks for one (`requireEnv`, `readCronSecret`),
 * never when the module loads: the layout, robots, the sitemap and the
 * start-up check import this file, so a wrong value here would otherwise stop
 * the build and every page, not only the part that needs it.
 */
const RUN_TIME = {
  /** The Postgres address (Neon). */
  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    error: 'must be a postgres:// or postgresql:// address',
  }),
  /** What the import's caller sends as `Authorization: Bearer …`. */
  CRON_SECRET: z.string().min(16, { error: 'must be at least 16 characters' }),
};

type RunTimeVariable = keyof typeof RUN_TIME;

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

const describeProblems = (error: z.ZodError): string =>
  error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`).join('; ');

/** Checks `process.env` once; a wrong variable stops the app with its name in the message. */
const readEnv = (): z.infer<typeof schema> => {
  const result = schema.safeParse({ SITE_URL: resolveSiteUrl(process.env) });
  if (!result.success) {
    throw new Error(`Invalid environment variable. ${describeProblems(result.error)}`);
  }
  return result.data;
};

export const env = readEnv();

type RunTimeResult = { value: string } | { problem: string } | { unset: true };

/** Reads one run-time variable now; an empty value counts as unset. Messages never hold the value. */
const readRunTime = (name: RunTimeVariable): RunTimeResult => {
  const raw = process.env[name];
  if (!raw) return { unset: true };
  const result = RUN_TIME[name].safeParse(raw);
  if (result.success) return { value: result.data };
  const reasons = result.error.issues.map((issue) => issue.message).join('; ');
  return { problem: `Invalid environment variable. ${name} ${reasons}` };
};

/** A variable only some requests need, checked when one of them asks for it; throws with its name. */
export const requireEnv = ({ name }: { name: RunTimeVariable }): string => {
  const read = readRunTime(name);
  if ('value' in read) return read.value;
  if ('problem' in read) throw new Error(read.problem);
  throw new Error(`Missing environment variable. ${name} is not set`);
};

/**
 * `CRON_SECRET`, or `undefined` when it is unset or invalid (too short: a
 * warning names it), so the import answers 401 and nothing else breaks.
 */
export const readCronSecret = (): string | undefined => {
  const read = readRunTime('CRON_SECRET');
  if ('value' in read) return read.value;
  if ('problem' in read) console.warn(`${read.problem}; the import refuses every request.`);
  return undefined;
};
