import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// `env` checks `process.env` when the module is first loaded, so each case sets the
// environment, forgets the loaded modules and imports it again.
const loadEnv = async () => {
  vi.resetModules();
  return (await import('@/lib/env')).env;
};

beforeEach(() => {
  vi.stubEnv('SITE_URL', undefined);
  vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', undefined);
  vi.stubEnv('DATABASE_URL', undefined);
  vi.stubEnv('CRON_SECRET', undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('env', () => {
  it('takes SITE_URL as set', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SITE_URL', 'https://acme.test');
    expect((await loadEnv()).SITE_URL).toBe('https://acme.test');
  });

  it('defaults to a localhost address outside production', async () => {
    vi.stubEnv('NODE_ENV', 'development');
    expect((await loadEnv()).SITE_URL).toBe('http://localhost:3000');
  });

  it('requires SITE_URL in production, and the message names it', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    await expect(loadEnv()).rejects.toThrow(/Invalid environment variable\. SITE_URL is required/);
  });

  it('counts an empty SITE_URL as unset', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SITE_URL', '');
    await expect(loadEnv()).rejects.toThrow(/SITE_URL is required/);
  });

  it('uses the production domain Vercel gives, with https in front', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'acme.vercel.app');
    expect((await loadEnv()).SITE_URL).toBe('https://acme.vercel.app');
  });

  it('prefers SITE_URL to the Vercel domain', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SITE_URL', 'https://acme.test');
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'acme.vercel.app');
    expect((await loadEnv()).SITE_URL).toBe('https://acme.test');
  });

  it('refuses an address that is not http or https, and the message names SITE_URL', async () => {
    vi.stubEnv('SITE_URL', 'ftp://acme.test');
    await expect(loadEnv()).rejects.toThrow(/SITE_URL must be an http or https address/);
  });

  it('refuses a value that is not an address at all', async () => {
    vi.stubEnv('SITE_URL', 'acme');
    await expect(loadEnv()).rejects.toThrow(/SITE_URL must be an http or https address/);
  });
});

describe('the variables only some requests need', () => {
  const DATABASE = 'postgresql://reader@db.example.test/awards?sslmode=require';
  const SECRET = 'a-secret-of-at-least-16';

  const production = () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('SITE_URL', 'https://acme.test');
  };

  it('lets the app start, and build, with neither set', async () => {
    production();
    const env = await loadEnv();
    expect(env.DATABASE_URL).toBeUndefined();
    expect(env.CRON_SECRET).toBeUndefined();
  });

  it('takes a postgres address and a long enough secret', async () => {
    production();
    vi.stubEnv('DATABASE_URL', DATABASE);
    vi.stubEnv('CRON_SECRET', SECRET);
    expect(await loadEnv()).toMatchObject({ DATABASE_URL: DATABASE, CRON_SECRET: SECRET });
    vi.stubEnv('DATABASE_URL', 'postgres://db.example.test/awards');
    expect((await loadEnv()).DATABASE_URL).toBe('postgres://db.example.test/awards');
  });

  it('counts an empty value as unset', async () => {
    production();
    vi.stubEnv('DATABASE_URL', '');
    vi.stubEnv('CRON_SECRET', '');
    expect(await loadEnv()).toMatchObject({ DATABASE_URL: undefined, CRON_SECRET: undefined });
  });

  it('refuses an address that is not postgres, naming the variable and not its value', async () => {
    production();
    vi.stubEnv('DATABASE_URL', 'https://leak-marker.example.test/awards');
    const failure = loadEnv();
    await expect(failure).rejects.toThrow(
      /DATABASE_URL must be a postgres:\/\/ or postgresql:\/\/ address/
    );
    await expect(failure).rejects.not.toThrow(/leak-marker/);
  });

  it('refuses a secret shorter than 16 characters, naming it and not its value', async () => {
    production();
    vi.stubEnv('CRON_SECRET', 'short-secret-15');
    const failure = loadEnv();
    await expect(failure).rejects.toThrow(/CRON_SECRET must be at least 16 characters/);
    await expect(failure).rejects.not.toThrow(/short-secret-15/);
  });

  it('gives a set value through requireEnv', async () => {
    production();
    vi.stubEnv('CRON_SECRET', SECRET);
    vi.resetModules();
    const { requireEnv } = await import('@/lib/env');
    expect(requireEnv({ name: 'CRON_SECRET' })).toBe(SECRET);
  });

  it('fails in requireEnv, with the name, when the value is not set', async () => {
    production();
    vi.resetModules();
    const { requireEnv } = await import('@/lib/env');
    expect(() => requireEnv({ name: 'DATABASE_URL' })).toThrow(
      'Missing environment variable. DATABASE_URL is not set'
    );
  });
});

describe('checkEnvironment', () => {
  const run = async () => {
    vi.resetModules();
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
    const print = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const { checkEnvironment } = await import('@/instrumentation-node');
    await checkEnvironment();
    return { exit, print };
  };

  it('ends the process with code 1 and prints the error when the environment is wrong', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const { exit, print } = await run();
    expect(exit).toHaveBeenCalledExactlyOnceWith(1);
    expect(String(print.mock.calls[0]?.[0])).toContain('SITE_URL');
  });

  it('leaves the process alone when the environment is right', async () => {
    vi.stubEnv('SITE_URL', 'https://acme.test');
    const { exit, print } = await run();
    expect(exit).not.toHaveBeenCalled();
    expect(print).not.toHaveBeenCalled();
  });
});
