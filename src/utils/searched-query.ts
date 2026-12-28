import type { AwardsQuery } from '@/types/award';
import { toSearchText } from '@/utils/search-text';

/**
 * The query with its names as they are compared with the stored ones
 * (`toSearchText`), so that "Rīgas dome" and "rigas  dome", which find the same
 * rows, are one query and one cache entry. For reading rows only: the form and
 * the links show what was typed.
 */
export const searchedQuery = ({ query }: { query: AwardsQuery }): AwardsQuery => ({
  ...query,
  name: query.name === undefined ? undefined : toSearchText({ text: query.name }),
  authority: toSearchText({ text: query.authority }),
  winner: toSearchText({ text: query.winner }),
});
