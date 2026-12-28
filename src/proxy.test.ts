import { NextRequest } from 'next/server';
import { describe, expect, it } from 'vitest';
import proxy, { config } from '@/proxy';

const request = ({ path, language }: { path: string; language?: string }) =>
  new NextRequest(`http://localhost:3000${path}`, {
    headers: language ? { 'accept-language': language } : {},
  });

describe('proxy', () => {
  it('lets a path with a language through', () => {
    const response = proxy(request({ path: '/lv/items' }));
    expect(response.headers.get('x-middleware-next')).toBe('1');
    expect(response.headers.get('location')).toBeNull();
  });

  it('sends the home page to the language the browser prefers', () => {
    const response = proxy(request({ path: '/', language: 'lv,en;q=0.5' }));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe('http://localhost:3000/lv');
  });

  it('sends a path with no language to the default language when the browser has no preference', () => {
    const response = proxy(request({ path: '/items' }));
    expect(response.headers.get('location')).toBe('http://localhost:3000/lv/items');
  });

  it('keeps the query string', () => {
    const response = proxy(request({ path: '/items?q=desk&page=2', language: 'lv' }));
    expect(response.headers.get('location')).toBe('http://localhost:3000/lv/items?q=desk&page=2');
  });

  it('sends an old list address (the home page with a query) to the list for good, keeping the query', () => {
    const response = proxy(request({ path: '/en?winnerId=40103999001&sort=price' }));
    expect(response.status).toBe(308);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/en/contracts?winnerId=40103999001&sort=price'
    );
  });

  it('sends an old list address with no language to the list in the preferred one', () => {
    const response = proxy(request({ path: '/?authority=rigas', language: 'ru' }));
    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/ru/contracts?authority=rigas'
    );
  });

  it('lets the home page through when it has no query', () => {
    const response = proxy(request({ path: '/lv' }));
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it('leaves a query on another page alone', () => {
    const response = proxy(request({ path: '/lv/contracts?page=2' }));
    expect(response.headers.get('x-middleware-next')).toBe('1');
  });

  it.each(['winnerId=40103999001', 'sort=price&authorityId=90000000001'])(
    'has the page of one company or buyer drawn by its own route, at the list’s address (%s)',
    (search) => {
      const response = proxy(request({ path: `/lv/contracts?${search}` }));
      expect(response.headers.get('x-middleware-rewrite')).toBe(
        `http://localhost:3000/lv/contracts/of?${search}`
      );
      expect(response.headers.get('location')).toBeNull();
    }
  );

  it('sends the path of that route itself to the list, with the query', () => {
    const response = proxy(request({ path: '/en/contracts/of?winnerId=40103999001' }));
    expect(response.headers.get('location')).toBe(
      'http://localhost:3000/en/contracts?winnerId=40103999001'
    );
  });

  it('puts a language in front of a first segment that is not one', () => {
    const response = proxy(request({ path: '/xx/items', language: 'lv' }));
    expect(response.headers.get('location')).toBe('http://localhost:3000/lv/xx/items');
  });
});

describe('the proxy matcher', () => {
  const [pattern = ''] = config.matcher;
  const matches = (path: string) => new RegExp(`^${pattern}$`).test(path);

  it('covers pages', () => {
    expect(matches('/')).toBe(true);
    expect(matches('/items')).toBe(true);
  });

  it('leaves out Next.js files and files with an extension', () => {
    expect(matches('/_next/static/chunk.js')).toBe(false);
    expect(matches('/favicon.ico')).toBe(false);
    expect(matches('/robots.txt')).toBe(false);
  });

  it('leaves route handlers under /api alone, and still covers a page whose name starts with api', () => {
    expect(matches('/api')).toBe(false);
    expect(matches('/api/')).toBe(false);
    expect(matches('/api/health')).toBe(false);
    expect(matches('/apiary')).toBe(true);
  });
});
