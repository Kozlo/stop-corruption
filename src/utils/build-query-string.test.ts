import { describe, expect, it } from 'vitest';
import { buildQueryString } from '@/utils/build-query-string';

describe('buildQueryString', () => {
  it('writes the values with a leading question mark', () => {
    expect(buildQueryString({ params: { q: 'desk', page: '2' } })).toBe('?q=desk&page=2');
  });

  it('leaves out empty and missing values', () => {
    expect(buildQueryString({ params: { q: '', sort: undefined, page: '2' } })).toBe('?page=2');
  });

  it('gives an empty string when nothing is left, with no question mark', () => {
    expect(buildQueryString({ params: { q: '', sort: undefined } })).toBe('');
    expect(buildQueryString({ params: {} })).toBe('');
  });

  it('escapes what a URL cannot hold', () => {
    expect(buildQueryString({ params: { q: 'a&b=c d' } })).toBe('?q=a%26b%3Dc+d');
  });
});
