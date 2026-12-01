import { describe, expect, it } from 'vitest';
import { isBearerToken } from '@/utils/bearer-token';

const SECRET = 'a-secret-of-at-least-16-chars';

describe('isBearerToken', () => {
  it('accepts exactly Bearer and the secret', () => {
    expect(isBearerToken({ header: `Bearer ${SECRET}`, secret: SECRET })).toBe(true);
  });

  it.each([
    [null],
    [''],
    [SECRET],
    [`Bearer ${SECRET} `],
    [`Bearer ${SECRET}x`],
    [`Bearer ${SECRET.slice(0, -1)}`],
    [`bearer ${SECRET}`],
    ['Bearer '],
    ['Bearer'],
  ])('refuses %j', (header) => {
    expect(isBearerToken({ header, secret: SECRET })).toBe(false);
  });

  it('lets no one in when there is no secret, however the header looks', () => {
    expect(isBearerToken({ header: 'Bearer undefined', secret: undefined })).toBe(false);
    expect(isBearerToken({ header: 'Bearer ', secret: '' })).toBe(false);
    expect(isBearerToken({ header: 'Bearer ', secret: undefined })).toBe(false);
  });
});
