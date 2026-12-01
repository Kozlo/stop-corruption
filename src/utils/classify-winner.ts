import { FIRST_COMPANY_PREFIX, LATVIAN_ID_PATTERN } from '@/constants/import';
import type { WinnerKind } from '@/types/award';

/**
 * An 11-digit id whose first two digits are below 40 is a personal code, old
 * (the day of birth) or new (32...). Company numbers start at 40.
 */
export const isPersonalCode = ({ id }: { id: string | null }): boolean =>
  id !== null && LATVIAN_ID_PATTERN.test(id) && Number(id.slice(0, 2)) < FIRST_COMPANY_PREFIX;

interface Party {
  companyId: string | null;
  countryCode: string | null;
  isNaturalPerson: boolean;
}

/**
 * A person (N4) when the feed says so or the id is a personal code, whatever
 * the country; else a foreign company when the country is not Latvia.
 */
export const classifyWinner = ({ party }: { party: Party }): WinnerKind => {
  if (party.isNaturalPerson || isPersonalCode({ id: party.companyId })) return 'person';
  return party.countryCode === 'LVA' || party.countryCode === null ? 'company' : 'foreign';
};
