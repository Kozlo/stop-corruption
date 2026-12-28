import { describe, expect, it } from 'vitest';
import { AWARDS_SEARCH_MAX_LENGTH } from '@/constants/awards';
import { awardsQueryToParams, parseAwardsQuery } from '@/lib/awards-query';
import type { AwardsQuery } from '@/types/award';
import { buildQueryString } from '@/utils/build-query-string';

const DEFAULTS: AwardsQuery = {
  name: undefined,
  authority: '',
  winner: '',
  priceMin: undefined,
  priceMax: undefined,
  offersMin: undefined,
  offersMax: undefined,
  from: undefined,
  to: undefined,
  buyerKind: undefined,
  age: undefined,
  share: undefined,
  procedure: undefined,
  single: undefined,
  limit: undefined,
  repeat: undefined,
  split: undefined,
  winnerId: undefined,
  authorityId: undefined,
  sort: 'decided',
  direction: 'desc',
  page: 1,
};

const FULL = {
  name: 'Paraugs',
  authority: 'Rīgas dome',
  winner: 'Būvnieks',
  priceMin: '1000',
  priceMax: '50000',
  offersMin: '1',
  offersMax: '2',
  from: '2025-01-01',
  to: '2025-12-31',
  buyerKind: 'project',
  age: '1y',
  share: 'whole',
  procedure: 'direct',
  single: '1',
  limit: '1',
  repeat: '1',
  split: '1',
  sort: 'price',
  direction: 'asc',
  page: '3',
};

describe('parseAwardsQuery', () => {
  it('gives the defaults for no parameters', () => {
    expect(parseAwardsQuery({})).toEqual(DEFAULTS);
  });

  it('reads every field', () => {
    expect(parseAwardsQuery(FULL)).toEqual({
      name: 'Paraugs',
      authority: 'Rīgas dome',
      winner: 'Būvnieks',
      priceMin: 1000,
      priceMax: 50000,
      offersMin: 1,
      offersMax: 2,
      from: '2025-01-01',
      to: '2025-12-31',
      buyerKind: 'project',
      age: '1y',
      share: 'whole',
      procedure: 'direct',
      single: true,
      limit: true,
      repeat: true,
      split: true,
      sort: 'price',
      direction: 'asc',
      page: 3,
    });
  });

  it('falls back to the default for every value that is not one, and never throws', () => {
    const raw = {
      priceMin: 'cheap',
      priceMax: '-5',
      offersMin: '1.5',
      offersMax: 'many',
      from: 'yesterday',
      to: '31/12/2025',
      buyerKind: 'private',
      age: '3y',
      share: 'triple',
      procedure: 'tender',
      single: 'yes',
      limit: 'on',
      repeat: 'true',
      split: 'yes',
      sort: 'random',
      direction: 'up',
      page: '0',
    };
    expect(parseAwardsQuery(raw)).toEqual(DEFAULTS);
  });

  it('reads the sort select as `order` when sort and direction are absent (no JavaScript)', () => {
    expect(parseAwardsQuery({ order: 'price-asc' })).toMatchObject({
      sort: 'price',
      direction: 'asc',
    });
    expect(parseAwardsQuery({ order: 'price-asc', sort: 'offers' })).toMatchObject({
      sort: 'offers',
      direction: 'desc',
    });
    expect(parseAwardsQuery({ order: 'nonsense' })).toMatchObject({
      sort: 'decided',
      direction: 'desc',
    });
  });

  it('reads the share filter, and reads the share sort from the sort select', () => {
    expect(parseAwardsQuery({ share: 'double' }).share).toBe('double');
    expect(parseAwardsQuery({ order: 'share-desc' })).toMatchObject({
      sort: 'share',
      direction: 'desc',
    });
    expect(parseAwardsQuery({ order: 'turnover-asc' })).toMatchObject({
      sort: 'turnover',
      direction: 'asc',
    });
  });

  it('reads the kind of procedure and the mark, and ignores any other value', () => {
    for (const procedure of ['competition', 'direct', 'unstated'] as const) {
      expect(parseAwardsQuery({ procedure }).procedure).toBe(procedure);
    }
    expect(parseAwardsQuery({ procedure: 'Direct' }).procedure).toBeUndefined();
    expect(parseAwardsQuery({ single: '1' }).single).toBe(true);
    for (const bad of ['0', 'true', '01', ' 1', 'on']) {
      expect(parseAwardsQuery({ single: bad }).single).toBeUndefined();
    }
    expect(awardsQueryToParams({ ...DEFAULTS, single: false }).single).toBeUndefined();
  });

  it('reads "at the limit" and "repeated single tenders" only as `1`, and writes them back', () => {
    expect(parseAwardsQuery({ limit: '1', repeat: '1' })).toMatchObject({
      limit: true,
      repeat: true,
    });
    for (const bad of ['0', 'yes', '1 ']) {
      expect(parseAwardsQuery({ limit: bad, repeat: bad })).toMatchObject({
        limit: undefined,
        repeat: undefined,
      });
    }
    expect(awardsQueryToParams({ ...DEFAULTS, limit: true, repeat: true })).toMatchObject({
      limit: '1',
      repeat: '1',
    });
    expect(awardsQueryToParams({ ...DEFAULTS, limit: false }).limit).toBeUndefined();
  });

  it('reads the two exact ids, and ignores one that is not an id', () => {
    expect(parseAwardsQuery({ winnerId: '40000000001' }).winnerId).toBe('40000000001');
    expect(parseAwardsQuery({ authorityId: '90000000001' }).authorityId).toBe('90000000001');
    expect(parseAwardsQuery({ authorityId: 'EU-123A' }).authorityId).toBe('EU-123A');
    for (const bad of ['4000000000', '400000000011', 'abc', '4000000000a', '', 'LV']) {
      expect(parseAwardsQuery({ winnerId: bad }).winnerId).toBeUndefined();
    }
    for (const bad of ['', 'a b', 'x'.repeat(21), "1'; drop table awards", '%']) {
      expect(parseAwardsQuery({ authorityId: bad }).authorityId).toBeUndefined();
    }
  });

  it('never takes a personal code as a winner or a buyer id', () => {
    expect(parseAwardsQuery({ winnerId: '01019012345' }).winnerId).toBeUndefined();
    expect(parseAwardsQuery({ winnerId: '32123456789' }).winnerId).toBeUndefined();
    expect(parseAwardsQuery({ authorityId: '01019012345' }).authorityId).toBeUndefined();
    expect(parseAwardsQuery({ authorityId: '010190-12345' }).authorityId).toBeUndefined();
    expect(parseAwardsQuery({ authorityId: '320000-12345' }).authorityId).toBeUndefined();
    expect(parseAwardsQuery({ authorityId: 'EU-12345' }).authorityId).toBe('EU-12345');
  });

  it('keeps the two ids in the address it writes', () => {
    const query = parseAwardsQuery({ winnerId: '40000000001', authorityId: '90000000001' });
    expect(awardsQueryToParams(query)).toMatchObject({
      winnerId: '40000000001',
      authorityId: '90000000001',
    });
  });

  it('refuses a year before 2000 or after 2100, which Postgres may not even hold', () => {
    expect(parseAwardsQuery({ from: '0000-01-01' }).from).toBeUndefined();
    expect(parseAwardsQuery({ from: '1999-12-31' }).from).toBeUndefined();
    expect(parseAwardsQuery({ to: '2101-01-01' }).to).toBeUndefined();
    expect(parseAwardsQuery({ from: '2000-01-01', to: '2100-12-31' })).toMatchObject({
      from: '2000-01-01',
      to: '2100-12-31',
    });
  });

  it('refuses a day that is not on the calendar', () => {
    expect(parseAwardsQuery({ from: '2025-02-30' }).from).toBeUndefined();
    expect(parseAwardsQuery({ from: '2025-13-01' }).from).toBeUndefined();
    expect(parseAwardsQuery({ to: '2025-00-10' }).to).toBeUndefined();
    expect(parseAwardsQuery({ to: '2025-1-1' }).to).toBeUndefined();
    expect(parseAwardsQuery({ from: '2024-02-29' }).from).toBe('2024-02-29');
  });

  it('refuses a page that is not a plain positive whole number', () => {
    expect(parseAwardsQuery({ page: '2.5' }).page).toBe(1);
    expect(parseAwardsQuery({ page: '1e3' }).page).toBe(1);
    expect(parseAwardsQuery({ page: '-2' }).page).toBe(1);
  });

  it('caps the page, so an address cannot ask for an offset of millions', () => {
    expect(parseAwardsQuery({ page: '10000' }).page).toBe(10000);
    expect(parseAwardsQuery({ page: '10001' }).page).toBe(10000);
    expect(parseAwardsQuery({ page: '9999999' }).page).toBe(10000);
    expect(parseAwardsQuery({ page: '9'.repeat(400) }).page).toBe(10000);
  });

  it('allows a price of zero and refuses one longer than twelve digits or with cents', () => {
    expect(parseAwardsQuery({ priceMin: '0' }).priceMin).toBe(0);
    expect(parseAwardsQuery({ priceMax: '999999999999' }).priceMax).toBe(999999999999);
    expect(parseAwardsQuery({ priceMax: '1000000000000' }).priceMax).toBeUndefined();
    expect(parseAwardsQuery({ priceMin: '1000000000000' }).priceMin).toBeUndefined();
    expect(parseAwardsQuery({ priceMin: '10.50' }).priceMin).toBeUndefined();
  });

  it('allows zero offers and refuses more than four digits', () => {
    expect(parseAwardsQuery({ offersMax: '0' }).offersMax).toBe(0);
    expect(parseAwardsQuery({ offersMin: '10000' }).offersMin).toBeUndefined();
  });

  it('takes the first of a repeated parameter', () => {
    expect(parseAwardsQuery({ winner: ['a', 'b'], page: ['2', '5'] })).toMatchObject({
      winner: 'a',
      page: 2,
    });
  });

  it('treats empty fields, as a plain form sends them, as unset', () => {
    const empty = Object.fromEntries(Object.keys(FULL).map((key) => [key, '']));
    expect(parseAwardsQuery(empty)).toEqual(DEFAULTS);
  });

  it('drops control characters, which Postgres refuses in a pattern (NUL), before trimming', () => {
    expect(parseAwardsQuery({ winner: '\u0000' }).winner).toBe('');
    expect(parseAwardsQuery({ winner: 'SIA\u0000 Būve\u001f\u007f' }).winner).toBe('SIA Būve');
    expect(parseAwardsQuery({ authority: '\t\n dome \r\u0000' }).authority).toBe('dome');
  });

  it('cuts a long name by characters, never leaving half of one', () => {
    const emoji = '\u{1F3D7}';
    const long = 'a'.repeat(AWARDS_SEARCH_MAX_LENGTH - 1) + emoji + 'b';
    expect(parseAwardsQuery({ winner: long }).winner).toBe(
      'a'.repeat(AWARDS_SEARCH_MAX_LENGTH - 1) + emoji
    );
    expect(parseAwardsQuery({ winner: emoji.repeat(150) }).winner).toBe(
      emoji.repeat(AWARDS_SEARCH_MAX_LENGTH)
    );
  });

  it('trims the names and cuts one over the limit', () => {
    expect(parseAwardsQuery({ authority: '  dome  ' }).authority).toBe('dome');
    const long = 'a'.repeat(AWARDS_SEARCH_MAX_LENGTH + 50);
    expect(parseAwardsQuery({ winner: long }).winner).toBe('a'.repeat(AWARDS_SEARCH_MAX_LENGTH));
  });

  it('trims a name that was cut at a space, so that its address reads back as itself', () => {
    const cut = 'a'.repeat(AWARDS_SEARCH_MAX_LENGTH - 1);
    expect(parseAwardsQuery({ winner: `${cut} b` }).winner).toBe(cut);
  });

  it('swaps every range written the wrong way round', () => {
    const raw = { priceMin: '90', priceMax: '10', offersMin: '5', offersMax: '1' };
    expect(parseAwardsQuery({ ...raw, from: '2025-12-31', to: '2025-01-01' })).toMatchObject({
      priceMin: 10,
      priceMax: 90,
      offersMin: 1,
      offersMax: 5,
      from: '2025-01-01',
      to: '2025-12-31',
    });
  });

  it('leaves a range with one end, or in order, as it is', () => {
    expect(parseAwardsQuery({ priceMin: '50' })).toMatchObject({
      priceMin: 50,
      priceMax: undefined,
    });
    expect(parseAwardsQuery({ to: '2025-01-01' })).toMatchObject({
      from: undefined,
      to: '2025-01-01',
    });
    expect(parseAwardsQuery({ offersMin: '2', offersMax: '2' })).toMatchObject({
      offersMin: 2,
      offersMax: 2,
    });
  });
});

describe('awardsQueryToParams', () => {
  it('leaves out every empty field and the defaults, so the plain list has a plain address', () => {
    expect(buildQueryString({ params: awardsQueryToParams(DEFAULTS) })).toBe('');
  });

  it('writes every field that is set, and leaves the page to the link', () => {
    expect(awardsQueryToParams(parseAwardsQuery(FULL))).toEqual({ ...FULL, page: undefined });
  });

  it('writes a zero', () => {
    expect(awardsQueryToParams({ ...DEFAULTS, priceMin: 0, offersMax: 0 })).toMatchObject({
      priceMin: '0',
      offersMax: '0',
    });
  });

  it('reads back as the same query', () => {
    const query = parseAwardsQuery({ ...FULL, sort: 'decided', direction: 'desc' });
    const params = Object.fromEntries(
      Object.entries(awardsQueryToParams(query)).filter(([, value]) => value !== undefined)
    );
    expect(parseAwardsQuery({ ...params, page: '3' })).toEqual(query);
  });
});
