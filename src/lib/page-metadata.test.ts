import { describe, expect, it } from 'vitest';
import { buildPageMetadata, languageAlternates } from '@/lib/page-metadata';

describe('languageAlternates', () => {
  it('lists every language, and the default language as x-default', () => {
    expect(languageAlternates({ path: '/items' })).toEqual({
      en: '/en/items',
      lv: '/lv/items',
      ru: '/ru/items',
      'x-default': '/lv/items',
    });
  });

  it('gives the bare language address for the home page', () => {
    expect(languageAlternates({ path: '' })).toEqual({
      en: '/en',
      lv: '/lv',
      ru: '/ru',
      'x-default': '/lv',
    });
  });
});

describe('buildPageMetadata', () => {
  it('sets the title, the description, the canonical address of this language and the others', () => {
    expect(
      buildPageMetadata({
        locale: 'lv',
        path: '/items',
        title: 'Vienības',
        description: 'Saraksts',
      })
    ).toEqual({
      title: 'Vienības',
      description: 'Saraksts',
      alternates: {
        canonical: '/lv/items',
        languages: { en: '/en/items', lv: '/lv/items', ru: '/ru/items', 'x-default': '/lv/items' },
      },
    });
  });
});
