import { describe, expect, it } from 'vitest';
import { databaseAddress, describeFailure, migrationPlan } from '@/utils/migration-run';

const POOLED = 'postgresql://app:pw%24123@ep-made-up-1-pooler.eu-central-1.aws.neon.tech/shop';

const addressFrom = (values: Record<string, string | undefined>) =>
  databaseAddress({
    sources: Object.entries(values).map(([name, value]) => ({
      name,
      variables: { DATABASE_URL: value },
    })),
  });

describe('databaseAddress', () => {
  it("turns Neon's pooled host into the direct one and keeps the rest", () => {
    expect(addressFrom({ '.env': `${POOLED}?sslmode=require` })).toEqual({
      url: 'postgresql://app:pw%24123@ep-made-up-1.eu-central-1.aws.neon.tech/shop?sslmode=require',
      host: 'ep-made-up-1.eu-central-1.aws.neon.tech',
      database: 'shop',
      from: '.env',
    });
  });

  it('leaves a direct host and a host that is not Neon as they are', () => {
    expect(addressFrom({ '.env': 'postgres://a:b@ep-made-up-1.neon.tech/x' })).toMatchObject({
      host: 'ep-made-up-1.neon.tech',
    });
    expect(addressFrom({ '.env': 'postgres://a:b@db-pooler.example.com/x' })).toMatchObject({
      host: 'db-pooler.example.com',
    });
  });

  it('takes the first source with a value; an empty one counts as unset', () => {
    const read = addressFrom({
      'the shell': undefined,
      '.env.local': '',
      '.env': 'postgres://a:b@second.example.com/x',
    });
    expect(read).toMatchObject({ from: '.env', host: 'second.example.com' });
  });

  it.each(['postgres://a:pa\\$word@h.example.com/x', 'postgres://a:b@${PGHOST}/x'])(
    'refuses %s in a file, which the app reads another way, and takes a $ from the shell',
    (value) => {
      const variables = { DATABASE_URL: value };
      const inFile = databaseAddress({ sources: [{ name: '.env', variables, isFile: true }] });
      expect(inFile).toEqual({
        problem: expect.stringContaining('DATABASE_URL in .env has a "$"') as string,
      });
      const shell = { name: 'the shell', variables: { DATABASE_URL: 'postgres://a:p$w@h/x' } };
      expect(databaseAddress({ sources: [shell] })).toMatchObject({ host: 'h' });
    }
  );

  it('says where it looked when there is none', () => {
    expect(addressFrom({ 'the shell': undefined, '.env': '' })).toEqual({
      problem: 'DATABASE_URL is not set (looked in: the shell, .env)',
    });
  });

  it.each([
    '<direct address>',
    'https://a:hunter2@example.com/x',
    "psql 'postgres://a:hunter2@h/x'",
  ])('refuses %s without repeating it', (value) => {
    expect(addressFrom({ '.env': value })).toEqual({
      problem: 'DATABASE_URL in .env is not a postgresql:// address',
    });
  });
});

describe('migrationPlan', () => {
  const entries = [
    { tag: '0000_first', when: 100 },
    { tag: '0001_second', when: 200 },
    { tag: '0002_third', when: 300 },
  ];

  it.each([
    { applied: [], pending: ['0000_first', '0001_second', '0002_third'], passedOver: [] },
    { applied: [100, 200], pending: ['0002_third'], passedOver: [] },
    { applied: [100, 200, 300], pending: [], passedOver: [] },
    { applied: [100, 300], pending: [], passedOver: ['0001_second'] },
    { applied: [200], pending: ['0002_third'], passedOver: ['0000_first'] },
  ])('with $applied recorded', ({ applied, pending, passedOver }) => {
    expect(migrationPlan({ entries, applied })).toEqual({ pending, passedOver });
  });
});

describe('describeFailure', () => {
  it("gives the statement and then the database's own reason", () => {
    const cause = Object.assign(new Error('column "x" already exists'), { code: '42701' });
    const error = new Error('Failed query: ALTER TABLE "a" ADD "x" text;\nparams: ', { cause });
    expect(describeFailure({ error, url: POOLED })).toEqual([
      'Failed query: ALTER TABLE "a" ADD "x" text;',
      'column "x" already exists (42701)',
    ]);
  });

  it('names the host when the connection never opened and the event says nothing', () => {
    expect(describeFailure({ error: { type: 'error', message: '' }, url: POOLED })).toEqual([
      'no answer from ep-made-up-1-pooler.eu-central-1.aws.neon.tech: is the address right, and is this machine online?',
    ]);
  });

  it('takes the password out, as written in the address and as it is', () => {
    const error = new Error(`cannot use ${POOLED}: pw$123 or pw%24123 is wrong`);
    const text = describeFailure({ error, url: POOLED }).join('\n');
    expect(text).toBe('cannot use …: … or … is wrong');
  });

  it('still gives the reason when the password has a bare %', () => {
    const error = new Error('refused 100%pw');
    expect(describeFailure({ error, url: 'postgres://a:100%pw@h/x' })).toEqual(['refused …']);
  });

  it('ends when an error is its own cause', () => {
    const error = new Error('round');
    error.cause = error;
    expect(describeFailure({ error, url: POOLED })).toEqual(['round']);
  });
});
