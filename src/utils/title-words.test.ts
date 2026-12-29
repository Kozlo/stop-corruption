import { describe, expect, it } from 'vitest';
import { titleWords } from '@/utils/title-words';

describe('the words a title is looked for by', () => {
  it('are the typed ones without case or marks, each once', () => {
    expect(titleWords({ text: ' Ceļu  REMONTS celu ' })).toEqual(['celu', 'remonts']);
    expect(titleWords({ text: '  ' })).toEqual([]);
  });

  it('leave out a word that is a part of another', () => {
    expect(titleWords({ text: 'ceļ ceļu a remonts' })).toEqual(['celu', 'a', 'remonts']);
  });

  it('are read without the signs around them, and a sign alone as itself', () => {
    expect(titleWords({ text: '„Remonts”, "skola", 50% _' })).toEqual([
      'remonts',
      'skola',
      '50%',
      '_',
    ]);
  });

  it('are ten at most', () => {
    expect(titleWords({ text: 'b c d f g h i j k l m n' })).toHaveLength(10);
  });
});
