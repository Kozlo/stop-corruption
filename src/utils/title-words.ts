import { toSearchText } from '@/utils/search-text';

/** More words than a title is looked for by; the rest of what was typed is left out. */
const MOST_WORDS = 10;

/** The signs around a word: `remonts,` and `"remonts"`. A percent sign after a number stays. */
const SIGNS_AROUND = /^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu;

/** A word without the signs around it; one that is nothing but signs is kept. */
const bare = (word: string): string => word.replace(SIGNS_AROUND, '') || word;

/**
 * The words a title is looked for by, as the stored titles are written: each once, and none that
 * is a part of another ("road" where "roadworks" is typed too), which would find nothing more.
 */
export const titleWords = ({ text }: { text: string }): string[] => {
  const words = [...new Set(toSearchText({ text }).split(' ').map(bare))].filter(
    (word) => word !== ''
  );
  return words
    .filter((word) => !words.some((other) => other !== word && other.includes(word)))
    .slice(0, MOST_WORDS);
};
