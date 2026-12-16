import { describe, expect, it } from 'vitest';
import { atomFeed, escapeXml } from '@/utils/atom-feed';

const head = {
  id: 'https://example.test/api/awards/feed?single=1',
  title: 'One tender & more',
  subtitle: 'A made-up feed',
  selfHref: 'https://example.test/api/awards/feed?single=1&lang=en',
  pageHref: 'https://example.test/en?single=1',
  author: 'Example',
  updated: '2026-12-01',
  language: 'en',
};

describe('escapeXml', () => {
  it('escapes the five characters and drops what XML cannot hold', () => {
    expect(escapeXml({ text: `<a href="x">'&'</a>\u0001` })).toBe(
      '&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;'
    );
  });
});

describe('atomFeed', () => {
  it('writes the head, an escaped address and each entry with its day at midnight UTC', () => {
    const xml = atomFeed({
      head,
      entries: [
        {
          id: 'urn:uuid:00000000-0000-4000-8000-000000000001',
          title: 'SIA "Made Up" – A Town Council',
          summary: 'Price 41 999 €',
          href: 'https://example.test/x?a=1&b=2',
          updated: '2026-11-30',
        },
      ],
    });
    expect(xml).toContain('<title>One tender &amp; more</title>');
    expect(xml).toContain('href="https://example.test/api/awards/feed?single=1&amp;lang=en"');
    expect(xml).toContain('<updated>2026-12-01T00:00:00Z</updated>');
    expect(xml).toContain('<title>SIA &quot;Made Up&quot; – A Town Council</title>');
    expect(xml).toContain('<link rel="alternate" href="https://example.test/x?a=1&amp;b=2"/>');
    expect(xml).toContain('<updated>2026-11-30T00:00:00Z</updated>');
    expect(xml.match(/<entry>/g)).toHaveLength(1);
  });

  it('is a feed with no entries when nothing matches', () => {
    expect(atomFeed({ head, entries: [] })).not.toContain('<entry>');
  });
});
