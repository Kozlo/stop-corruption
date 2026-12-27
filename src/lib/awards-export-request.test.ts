import { describe, expect, it } from 'vitest';
import { readExportRequest } from '@/lib/awards-export-request';

const read = ({ kind = 'csv', search }: { kind?: 'csv' | 'feed'; search: string }) =>
  readExportRequest({
    kind,
    request: new Request(`https://example.test/api/awards/${kind}${search}`),
  });

/** Follows the redirects from an address, as a client does: how many there were, and where they end. */
const follow = ({ kind, search }: { kind: 'csv' | 'feed'; search: string }) => {
  let address = search;
  for (let hops = 0; hops < 5; hops += 1) {
    const { movedTo } = read({ kind, search: address });
    if (movedTo === null) return { hops, address };
    address = movedTo.slice(`/api/awards/${kind}`.length);
  }
  return { hops: Infinity, address };
};

describe('readExportRequest', () => {
  it('reads the query from the first row and the language, and leaves the canonical address alone', () => {
    const { query, locale, movedTo } = read({
      search: '?winner=B%C5%ABve&sort=price&direction=asc&lang=en',
    });
    expect(query).toMatchObject({ winner: 'Būve', sort: 'price', direction: 'asc', page: 1 });
    expect(locale).toBe('en');
    expect(movedTo).toBeNull();
  });

  it('sends an address with a parameter that says nothing to the one without it', () => {
    expect(read({ search: '?zz=1&single=1&lang=lv' }).movedTo).toBe(
      '/api/awards/csv?single=1&lang=lv'
    );
    expect(read({ search: '?page=7&lang=lv' }).movedTo).toBe('/api/awards/csv?lang=lv');
    expect(read({ search: '?priceMin=abc&lang=xx' }).movedTo).toBe('/api/awards/csv?lang=lv');
    expect(read({ search: '' }).movedTo).toBe('/api/awards/csv?lang=lv');
  });

  it('writes the language and the sort select as the links of the site do', () => {
    expect(read({ search: '?order=price-asc' }).movedTo).toBe(
      '/api/awards/csv?sort=price&direction=asc&lang=lv'
    );
  });

  it('leaves the order out of a feed', () => {
    expect(read({ kind: 'feed', search: '?sort=price&single=1&lang=ru' }).movedTo).toBe(
      '/api/awards/feed?single=1&lang=ru'
    );
    expect(read({ kind: 'feed', search: '?single=1&lang=ru' }).movedTo).toBeNull();
  });

  it('takes the parameters in any order and in any encoding of the same text', () => {
    expect(read({ search: '?lang=en&single=1' }).movedTo).toBeNull();
    expect(read({ search: '?winner=a%20b&lang=en' }).movedTo).toBeNull();
    expect(read({ search: '?winner=a+b&lang=en' }).movedTo).toBeNull();
    expect(read({ search: "?winner='a'~(b)*&lang=en" }).movedTo).toBeNull();
  });

  it('sends a repeated parameter to the address with one of it', () => {
    expect(read({ search: '?single=1&single=1&lang=en' }).movedTo).toBe(
      '/api/awards/csv?single=1&lang=en'
    );
  });

  it.each([
    ['nothing', ''],
    ['a NUL', '?winner=%00&lang=lv'],
    ['a NUL in a name', '?winner=SIA%00%20B%C5%ABve%1F'],
    ['repeated values', '?winner=a&winner=b&page=2&page=3&lang=lv&lang=en'],
    ['brackets', '?winner[]=a&winner[x]=b'],
    ['names of object members', '?__proto__=1&constructor=2&sort=constructor'],
    ['a value encoded twice', '?winner=%2541%252B'],
    ['a plus, an ampersand and a hash', '?winner=a%2Bb%26c%23d'],
    ['a broken escape', '?winner=%E0%A4%A&authority=%'],
    ['half of a surrogate pair', '?winner=%ED%A0%80'],
    ['Cyrillic', '?winner=%D0%A1%D1%82%D1%80%D0%BE%D0%B9&authority=Ёлка'],
    ['spaces of other kinds', '?winner=%C2%A0a%E2%80%83&authority=%EF%BB%BFb'],
    ['a long text', `?winner=${'a'.repeat(15_000)}`],
    ['a long text cut at a space', `?winner=${'a'.repeat(99)}%20${'b'.repeat(50)}`],
    ['a long text of pairs', `?winner=${'%F0%9F%8F%97'.repeat(150)}`],
    ['a huge number', `?priceMin=${'9'.repeat(400)}&page=${'9'.repeat(400)}`],
    ['leading zeros', '?priceMin=007&offersMax=0000'],
    ['ranges the wrong way round', '?priceMin=9&priceMax=1&from=2025-12-31&to=2025-01-01'],
    ['an order and a sort', '?order=price-asc&sort=offers'],
    ['the defaults, written out', '?sort=decided&direction=desc&page=1&lang=lv'],
  ])('ends after at most one redirect: %s', (_name, search) => {
    for (const kind of ['csv', 'feed'] as const) {
      expect(follow({ kind, search }).hops).toBeLessThanOrEqual(1);
    }
  });
});
