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
    expect(response.headers.get('location')).toBe('http://localhost:3000/en/items');
  });

  it('keeps the query string', () => {
    const response = proxy(request({ path: '/items?q=desk&page=2', language: 'lv' }));
    expect(response.headers.get('location')).toBe('http://localhost:3000/lv/items?q=desk&page=2');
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
