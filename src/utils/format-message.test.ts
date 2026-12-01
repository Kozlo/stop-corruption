import { describe, expect, it } from 'vitest';
import { formatMessage } from '@/utils/format-message';

describe('formatMessage', () => {
  it('fills a placeholder, with a number or a string', () => {
    expect(formatMessage({ template: '{count} items', values: { count: 3 } })).toBe('3 items');
    expect(formatMessage({ template: 'Hello, {name}!', values: { name: 'Ada' } })).toBe(
      'Hello, Ada!'
    );
  });

  it('fills the same placeholder everywhere it appears', () => {
    expect(formatMessage({ template: '{n} of {n}', values: { n: 2 } })).toBe('2 of 2');
  });

  it('keeps an unknown placeholder as written', () => {
    expect(formatMessage({ template: 'Page {page} of {total}', values: { page: 1 } })).toBe(
      'Page 1 of {total}'
    );
  });

  it('fills a value of 0 and an empty string', () => {
    expect(formatMessage({ template: '{count} left{tail}', values: { count: 0, tail: '' } })).toBe(
      '0 left'
    );
  });
});
