import { toSearchText } from '@/utils/search-text';

// The short legal forms the site shows (`shorten-legal-form.ts`). The stored names have the long ones.
const FORM = '(?:vsia|sia|as|ps)';
const LEADING_FORM = new RegExp(`^${FORM}(?:\\s+|(?=["“”„«»]))`);
const TRAILING_FORM = new RegExp(`,?\\s+${FORM}$`);
const OUTER_QUOTES = /^["“”„«»\s]+|["“”„«»\s]+$/g;

/**
 * What was typed in a field for a name, as it is looked for in the stored names: `toSearchText`,
 * without the short legal form and the outer quotes. The site shows `SIA "X"` where the stored
 * name is `Sabiedrība ar ierobežotu atbildību "X"`, so a name copied from the page would find
 * nothing as it is. A text that is nothing but a form or quotes is kept.
 */
export const toNameSearch = ({ text }: { text: string }): string => {
  const searched = toSearchText({ text });
  const name = searched
    .replace(LEADING_FORM, '')
    .replace(TRAILING_FORM, '')
    .replace(OUTER_QUOTES, '');
  return name === '' ? searched : name;
};
