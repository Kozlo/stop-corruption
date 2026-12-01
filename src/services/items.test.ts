import { describe, expect, it } from 'vitest';
import { ITEMS_PAGE_SIZE } from '@/constants/items';
import { listItems } from '@/services/items';
import type { ItemsQuery } from '@/types/item';

const ALL: ItemsQuery = { q: '', category: '', sort: 'name-asc', page: 1 };

const list = (changes: Partial<ItemsQuery>) => listItems({ query: { ...ALL, ...changes } });

describe('listItems', () => {
  it('pages the whole list: a full first page of ten, out of sixty', () => {
    const result = list({});
    expect(result).toMatchObject({ total: 60, page: 1, pageCount: 6 });
    expect(result.items).toHaveLength(ITEMS_PAGE_SIZE);
  });

  it('finds a text in a name without regard to case', () => {
    const names = list({ q: 'DESK' }).items.map((item) => item.name);
    expect(names.length).toBeGreaterThan(0);
    names.forEach((name) => expect(name.toLowerCase()).toContain('desk'));
    expect(list({ q: 'desk' }).total).toBe(list({ q: 'DESK' }).total);
  });

  it('filters by category', () => {
    const result = list({ category: 'lighting' });
    expect(result.total).toBe(18);
    result.items.forEach((item) => expect(item.category).toBe('lighting'));
  });

  it('filters by price, both ends included', () => {
    const result = list({ min: 15, max: 15, sort: 'price-asc' });
    expect(result.total).toBeGreaterThan(0);
    result.items.forEach((item) => expect(item.price).toBe(15));
    expect(list({ min: 0 }).total).toBe(60);
    expect(list({ max: 0 }).total).toBe(0);
  });

  it('combines the filters', () => {
    const result = list({ q: 'light', category: 'lighting', min: 30, max: 80 });
    expect(result.total).toBeGreaterThan(0);
    result.items.forEach((item) => {
      expect(item.name.toLowerCase()).toContain('light');
      expect(item.category).toBe('lighting');
      expect(item.price).toBeGreaterThanOrEqual(30);
      expect(item.price).toBeLessThanOrEqual(80);
    });
  });

  it('sorts by name, both ways', () => {
    const ascending = list({ sort: 'name-asc' }).items.map((item) => item.name);
    const descending = list({ sort: 'name-desc' }).items.map((item) => item.name);
    expect(ascending).toEqual([...ascending].sort((a, b) => a.localeCompare(b)));
    expect(descending).toEqual([...descending].sort((a, b) => b.localeCompare(a)));
    expect(ascending[0]).not.toBe(descending[0]);
  });

  it('sorts by price, both ways, and by name among equal prices', () => {
    const ascending = list({ sort: 'price-asc' }).items;
    const descending = list({ sort: 'price-desc' }).items;
    expect(ascending[0]?.price).toBe(8);
    expect(descending[0]?.price).toBeGreaterThan(300);
    ascending.slice(1).forEach((item, index) => {
      expect(item.price).toBeGreaterThanOrEqual(ascending[index]?.price ?? Infinity);
    });
    descending.slice(1).forEach((item, index) => {
      expect(item.price).toBeLessThanOrEqual(descending[index]?.price ?? 0);
    });
  });

  it('puts items of the same price in name order, in either price sort', () => {
    const samePrice = (sort: 'price-asc' | 'price-desc') =>
      list({ sort, min: 15, max: 15 }).items.map((item) => item.name);
    const names = samePrice('price-asc');
    expect(names.length).toBeGreaterThan(1);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    expect(samePrice('price-desc')).toEqual(names);
  });

  it('gives the rest on the last page', () => {
    const result = list({ category: 'furniture', min: 50, page: 2 });
    expect(result.total).toBe(15);
    expect(result).toMatchObject({ page: 2, pageCount: 2 });
    expect(result.items).toHaveLength(5);
  });

  it('gives the last page for a page past the end', () => {
    const result = list({ page: 99 });
    expect(result).toMatchObject({ page: 6, pageCount: 6 });
    expect(result.items).toHaveLength(ITEMS_PAGE_SIZE);
    expect(result.items).toEqual(list({ page: 6 }).items);
  });

  it('gives one empty page when nothing matches', () => {
    expect(list({ q: 'no such item', page: 4 })).toEqual({
      items: [],
      total: 0,
      page: 1,
      pageCount: 1,
    });
  });
});
