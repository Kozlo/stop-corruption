import { describe, expect, it } from 'vitest';
import { escapeLike } from '@/utils/escape-like';

describe('escapeLike', () => {
  it('leaves ordinary text alone, letters with diacritics included', () => {
    expect(escapeLike({ text: 'SIA "Būvnieks" & Co.' })).toBe('SIA "Būvnieks" & Co.');
  });

  it('escapes the wildcards and the escape character, each time it appears', () => {
    expect(escapeLike({ text: '100%_a\\b%' })).toBe('100\\%\\_a\\\\b\\%');
  });
});
