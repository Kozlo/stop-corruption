import { describe, expect, it } from 'vitest';
import { ITEMS_SEARCH_MAX_LENGTH } from '@/constants/items';
import { itemsQueryToParams, parseItemsQuery } from '@/lib/items-query';
import type { ItemsQuery } from '@/types/item';

const DEFAULTS: ItemsQuery = {
  q: '',
  category: '',
  sort: 'name-asc',
  min: undefined,
  max: undefined,
  page: 1,
};

describe('parseItemsQuery', () => {
  it('gives the defaults for no parameters', () => {
    expect(parseItemsQuery({})).toEqual(DEFAULTS);
  });

  it('reads every field', () => {
    const raw = {
      q: 'lamp',
      category: 'lighting',
      sort: 'price-desc',
      min: '10',
      max: '90',
      page: '3',
    };
    expect(parseItemsQuery(raw)).toEqual({
      q: 'lamp',
      category: 'lighting',
      sort: 'price-desc',
      min: 10,
      max: 90,
      page: 3,
    });
  });

  it('falls back to the default for a value that is not one', () => {
    const raw = { category: 'toys', sort: 'random', min: 'cheap', max: '-5', page: '0' };
    expect(parseItemsQuery(raw)).toEqual(DEFAULTS);
  });

  it('refuses a page that is not a plain positive whole number', () => {
    expect(parseItemsQuery({ page: '2.5' }).page).toBe(1);
    expect(parseItemsQuery({ page: '1e3' }).page).toBe(1);
    expect(parseItemsQuery({ page: '-2' }).page).toBe(1);
    expect(parseItemsQuery({ page: '9999999' }).page).toBe(1);
  });

  it('refuses a price that is not a whole number, and allows zero', () => {
    expect(parseItemsQuery({ min: '1.5' }).min).toBeUndefined();
    expect(parseItemsQuery({ min: '0' }).min).toBe(0);
    expect(parseItemsQuery({ max: '1234567890' }).max).toBeUndefined();
  });

  it('takes the first of a repeated parameter', () => {
    expect(parseItemsQuery({ q: ['desk', 'lamp'], page: ['2', '5'] })).toMatchObject({
      q: 'desk',
      page: 2,
    });
  });

  it('treats empty fields, as a plain form sends them, as unset', () => {
    expect(parseItemsQuery({ q: '', category: '', sort: '', min: '', max: '', page: '' })).toEqual(
      DEFAULTS
    );
  });

  it('trims the search text', () => {
    expect(parseItemsQuery({ q: '  desk  ' }).q).toBe('desk');
  });

  it('cuts a search text over the limit', () => {
    const q = parseItemsQuery({ q: 'a'.repeat(ITEMS_SEARCH_MAX_LENGTH + 50) }).q;
    expect(q).toBe('a'.repeat(ITEMS_SEARCH_MAX_LENGTH));
  });

  it('keeps a search text that is exactly the limit', () => {
    const text = 'b'.repeat(ITEMS_SEARCH_MAX_LENGTH);
    expect(parseItemsQuery({ q: text }).q).toBe(text);
  });

  it('swaps a minimum above the maximum', () => {
    expect(parseItemsQuery({ min: '90', max: '10' })).toMatchObject({ min: 10, max: 90 });
  });

  it('leaves a range that is in order, or has one end, as it is', () => {
    expect(parseItemsQuery({ min: '10', max: '10' })).toMatchObject({ min: 10, max: 10 });
    expect(parseItemsQuery({ min: '50' }).min).toBe(50);
    expect(parseItemsQuery({ min: '50' }).max).toBeUndefined();
  });
});

describe('itemsQueryToParams', () => {
  it('leaves out the default sort and the empty fields', () => {
    expect(itemsQueryToParams({ ...DEFAULTS, q: 'desk' })).toEqual({
      q: 'desk',
      category: '',
      sort: undefined,
      min: undefined,
      max: undefined,
    });
  });

  it('writes the fields that are set, and a price of zero', () => {
    const query: ItemsQuery = {
      ...DEFAULTS,
      sort: 'price-asc',
      category: 'lighting',
      min: 0,
      max: 40,
    };
    expect(itemsQueryToParams(query)).toMatchObject({
      sort: 'price-asc',
      category: 'lighting',
      min: '0',
      max: '40',
    });
  });
});
