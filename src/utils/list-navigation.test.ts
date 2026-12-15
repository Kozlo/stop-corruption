import { describe, expect, it } from 'vitest';
import { listNavigation } from './list-navigation';

const current = 'https://example.com/en?winner=Alfa&page=2';

describe('listNavigation', () => {
  it('loads a sort or a page of the same list in place, where the visitor is', () => {
    expect(
      listNavigation({
        href: 'https://example.com/en?winner=Alfa&page=3',
        current,
        basePath: '/en',
      })
    ).toEqual({ href: '/en?winner=Alfa&page=3', scroll: false });
  });

  it('reads a company’s list from its top', () => {
    expect(listNavigation({ href: '/en?winnerId=40000000001', current, basePath: '/en' })).toEqual({
      href: '/en?winnerId=40000000001',
      scroll: true,
    });
  });

  it('reads the whole list from its top when a company’s list is left', () => {
    expect(
      listNavigation({
        href: '/en',
        current: 'https://example.com/en?authorityId=90000000001',
        basePath: '/en',
      })
    ).toEqual({ href: '/en', scroll: true });
  });

  it('leaves another page or another site to the browser', () => {
    expect(listNavigation({ href: '/en/about', current, basePath: '/en' })).toBeNull();
    expect(
      listNavigation({ href: 'https://open.iub.gov.lv/x', current, basePath: '/en' })
    ).toBeNull();
  });
});
