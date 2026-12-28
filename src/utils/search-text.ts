/**
 * A name as it is stored for search and as a typed search is compared: lower
 * case, every combining mark dropped (so "Rīgas" and "Rigas" are one text),
 * runs of white space as one space, the ends trimmed. The import writes the
 * `_search` columns with it and the list applies it to what was typed (`name-search.ts`), so the
 * two sides always match: change it and the stored columns must be refilled.
 *
 * Lower case comes first, so a capital whose lower case carries a mark loses
 * it too. Cyrillic stays Cyrillic, but й reads as и and ё as е, since their
 * marks decompose like any other.
 */
export const toSearchText = ({ text }: { text: string }): string =>
  text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\s+/g, ' ').trim();
