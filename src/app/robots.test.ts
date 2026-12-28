import { describe, expect, it, vi } from 'vitest';
import robots from '@/app/robots';
import { LIST_PATH } from '@/constants/app';
import { LOCALES } from '@/lib/i18n/locales';

vi.mock('@/lib/env', () => ({ env: { SITE_URL: 'https://example.test' } }));

// A robots pattern as the standard reads it: `*` is any run of characters, a match is from the
// start of the address (path and query).
const matches = ({ pattern, address }: { pattern: string; address: string }): boolean =>
  new RegExp(`^${pattern.split('*').map(escape).join('.*')}`).test(address);

const escape = (text: string): string => text.replace(/[.+?^${}()|[\]\\]/g, '\\$&');

const disallowed = (address: string): boolean => {
  const rules = robots().rules;
  const rule = Array.isArray(rules) ? rules[0] : rules;
  const list = [rule?.disallow ?? []].flat();
  return list.some((pattern) => matches({ pattern, address }));
};

describe('robots.txt', () => {
  it('keeps every agent off the view of one company or one buyer, in any position of the query', () => {
    expect(disallowed('/lv?winnerId=40000000001')).toBe(true);
    expect(disallowed('/en?sort=turnover&winnerId=40000000001')).toBe(true);
    expect(disallowed('/ru?authorityId=40000000001')).toBe(true);
    expect(disallowed('/ru?page=2&authorityId=EU-1&sort=price')).toBe(true);
  });

  it('keeps every agent off the CSV download and the feeds', () => {
    expect(disallowed('/api/awards/csv?lang=lv')).toBe(true);
    expect(disallowed('/api/awards/feed?single=1&lang=en')).toBe(true);
  });

  it('keeps every agent off the filtered, ordered and later pages of the list', () => {
    expect(disallowed('/lv/contracts?share=whole&page=2')).toBe(true);
    expect(disallowed('/en/contracts?winner=buve')).toBe(true);
    expect(disallowed('/ru/contracts?page=2')).toBe(true);
  });

  it('leaves the plain list and the other pages to the crawlers', () => {
    expect(disallowed('/lv')).toBe(false);
    expect(disallowed('/lv/about')).toBe(false);
    expect(disallowed('/en/flags')).toBe(false);
    for (const locale of LOCALES) expect(disallowed(`/${locale}${LIST_PATH}`)).toBe(false);
  });

  it('lets the robots that draw a shared link’s preview read any page, and nothing under /api/', () => {
    const { rules } = robots();
    const preview = Array.isArray(rules) ? rules[1] : undefined;
    expect(preview?.userAgent).toContain('facebookexternalhit');
    expect(preview?.disallow).toBe('/api/');
  });

  it('applies to every agent and names the sitemap', () => {
    const rules = robots().rules;
    expect(Array.isArray(rules) ? rules[0]?.userAgent : rules.userAgent).toBe('*');
    expect(robots().sitemap).toBe('https://example.test/sitemap.xml');
  });
});
