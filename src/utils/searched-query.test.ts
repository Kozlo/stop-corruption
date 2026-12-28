import { describe, expect, it } from 'vitest';
import { parseAwardsQuery } from '@/lib/awards-query';
import { searchedQuery } from '@/utils/searched-query';

describe('searchedQuery', () => {
  it('is one query for every spelling that finds the same rows', () => {
    const spellings = ['Rīgas  DOME', 'rigas dome', 'RĪGAS dome'].map((authority) =>
      searchedQuery({ query: parseAwardsQuery({ authority, winner: 'Būve' }) })
    );
    expect(spellings[0]).toMatchObject({ authority: 'rigas dome', winner: 'buve' });
    expect(spellings[1]).toEqual(spellings[0]);
    expect(spellings[2]).toEqual(spellings[0]);
  });

  it('reads the one search field the same way', () => {
    expect(searchedQuery({ query: parseAwardsQuery({ name: 'Rīgas  DOME' }) }).name).toBe(
      'rigas dome'
    );
  });

  it('reads the title without the case, the marks and the spaces, and keeps a legal form in it', () => {
    const title = 'Ceļu  remonts SIA';
    expect(searchedQuery({ query: parseAwardsQuery({ title }) }).title).toBe('celu remonts sia');
  });

  it('leaves every other field, and the query it was given, as they are', () => {
    const query = parseAwardsQuery({ winner: 'Ā', priceMin: '5', sort: 'price', page: '3' });
    expect(searchedQuery({ query })).toEqual({ ...query, winner: 'a' });
    expect(query.winner).toBe('Ā');
  });
});
