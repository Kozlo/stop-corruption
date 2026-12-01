import { describe, expect, it } from 'vitest';
import { findCurrentHref, replaceFirstSegment } from '@/utils/path-segments';

describe('replaceFirstSegment', () => {
  it('replaces the language and keeps the rest of the path', () => {
    expect(replaceFirstSegment({ pathname: '/en/items/3', segment: 'lv' })).toBe('/lv/items/3');
  });

  it('works on the home page, with or without a closing slash', () => {
    expect(replaceFirstSegment({ pathname: '/en', segment: 'lv' })).toBe('/lv');
    expect(replaceFirstSegment({ pathname: '/en/', segment: 'lv' })).toBe('/lv/');
  });
});

describe('findCurrentHref', () => {
  const hrefs = ['/en', '/en/items'];
  const rootHref = '/en';

  it('finds the page itself', () => {
    expect(findCurrentHref({ pathname: '/en/items', hrefs, rootHref })).toBe('/en/items');
  });

  it('finds the section a deeper path is below', () => {
    expect(findCurrentHref({ pathname: '/en/items/3', hrefs, rootHref })).toBe('/en/items');
  });

  it('matches the home page only exactly', () => {
    expect(findCurrentHref({ pathname: '/en', hrefs, rootHref })).toBe('/en');
    expect(findCurrentHref({ pathname: '/en/missing', hrefs, rootHref })).toBeUndefined();
  });

  it('does not take a longer name for a section: /en/items-old is not below /en/items', () => {
    expect(findCurrentHref({ pathname: '/en/items-old', hrefs, rootHref })).toBeUndefined();
  });

  it('prefers the longest match', () => {
    const nested = ['/en', '/en/items', '/en/items/new'];
    expect(findCurrentHref({ pathname: '/en/items/new/1', hrefs: nested, rootHref })).toBe(
      '/en/items/new'
    );
  });
});
