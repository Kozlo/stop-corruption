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

  const loadModule = async () => {
    vi.resetModules();
    return import('@/lib/env');
  };

  it('never stop the app or the build: neither is read when the module loads', async () => {
    production();
    vi.stubEnv('DATABASE_URL', 'https://leak-marker.example.test/awards');
    vi.stubEnv('CRON_SECRET', 'short-secret-15');
    await expect(loadEnv()).resolves.toMatchObject({ SITE_URL: 'https://acme.test' });
  });

  it('leave the start-up check alone when they are wrong', async () => {
    vi.resetModules();
    vi.stubEnv('SITE_URL', 'https://acme.test');
    vi.stubEnv('DATABASE_URL', 'not an address');
    vi.stubEnv('CRON_SECRET', 'short');
    const exit = vi.spyOn(process, 'exit').mockImplementation(() => undefined as never);
    const { checkEnvironment } = await import('@/instrumentation-node');
    await checkEnvironment();
    expect(exit).not.toHaveBeenCalled();
  });

  describe('requireEnv', () => {
    it('gives a postgres address and a long enough secret', async () => {
      production();
      vi.stubEnv('DATABASE_URL', DATABASE);
      vi.stubEnv('CRON_SECRET', SECRET);
      const { requireEnv } = await loadModule();
      expect(requireEnv({ name: 'DATABASE_URL' })).toBe(DATABASE);
      expect(requireEnv({ name: 'CRON_SECRET' })).toBe(SECRET);
      vi.stubEnv('DATABASE_URL', 'postgres://db.example.test/awards');
      expect(requireEnv({ name: 'DATABASE_URL' })).toBe('postgres://db.example.test/awards');
    });

    it('fails with the name when the value is not set, or empty', async () => {
      production();
      const { requireEnv } = await loadModule();
      expect(() => requireEnv({ name: 'DATABASE_URL' })).toThrow(
        'Missing environment variable. DATABASE_URL is not set'
      );
      vi.stubEnv('DATABASE_URL', '');
      expect(() => requireEnv({ name: 'DATABASE_URL' })).toThrow('DATABASE_URL is not set');
    });

    it('refuses an address that is not postgres, naming the variable and not its value', async () => {
      production();
      vi.stubEnv('DATABASE_URL', 'https://leak-marker.example.test/awards');
      const { requireEnv } = await loadModule();
      const read = () => requireEnv({ name: 'DATABASE_URL' });
      expect(read).toThrow(/DATABASE_URL must be a postgres:\/\/ or postgresql:\/\/ address/);
      expect(read).not.toThrow(/leak-marker/);
    });

    it('refuses a secret shorter than 16 characters, naming it and not its value', async () => {
      production();
      vi.stubEnv('CRON_SECRET', 'short-secret-15');
      const { requireEnv } = await loadModule();
      const read = () => requireEnv({ name: 'CRON_SECRET' });
      expect(read).toThrow(/CRON_SECRET must be at least 16 characters/);
      expect(read).not.toThrow(/short-secret-15/);
    });
  });

  describe('readCronSecret', () => {
    it('gives the secret when it is set and long enough', async () => {
      vi.stubEnv('CRON_SECRET', SECRET);
      const { readCronSecret } = await loadModule();
      expect(readCronSecret()).toBe(SECRET);
    });

    it('gives nothing, and says nothing, when it is not set or empty', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const { readCronSecret } = await loadModule();
      expect(readCronSecret()).toBeUndefined();
      vi.stubEnv('CRON_SECRET', '');
      expect(readCronSecret()).toBeUndefined();
      expect(warn).not.toHaveBeenCalled();
    });

    it('gives nothing for a secret that is too short, and warns with the name, not the value', async () => {
      vi.stubEnv('CRON_SECRET', 'short-secret-15');
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
      const { readCronSecret } = await loadModule();
      expect(readCronSecret()).toBeUndefined();
      const message = String(warn.mock.calls[0]?.[0]);
      expect(message).toContain('CRON_SECRET must be at least 16 characters');
      expect(message).not.toContain('short-secret-15');
    });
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
