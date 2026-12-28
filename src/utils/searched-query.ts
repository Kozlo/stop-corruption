import type { AwardsQuery } from '@/types/award';
import { toNameSearch } from '@/utils/name-search';
import { titleWords } from '@/utils/title-words';

/**
 * The query with its names as they are compared with the stored ones
 * (`toNameSearch`, and `titleWords` for the title), so that "Rīgas dome" and "rigas  dome", which find the same
 * rows, are one query and one cache entry. For reading rows only: the form and
 * the links show what was typed.
 */
export const searchedQuery = ({ query }: { query: AwardsQuery }): AwardsQuery => ({
  ...query,
  name: query.name === undefined ? undefined : toNameSearch({ text: query.name }),
  authority: toNameSearch({ text: query.authority }),
  winner: toNameSearch({ text: query.winner }),
  title: query.title === undefined ? undefined : titleWords({ text: query.title }).join(' '),
});
