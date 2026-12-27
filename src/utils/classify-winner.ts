import {
  ELEVEN_DIGIT_PERSON_COUNTRIES,
  FIRST_COMPANY_PREFIX,
  LATVIAN_ID_PATTERN,
  NEIGHBOUR_PERSONAL_NUMBER,
} from '@/constants/import';
import type { WinnerKind } from '@/types/award';
import { registrationNumber } from '@/utils/registration-number';

/**
 * An 11-digit id, however it is spaced, whose first two digits are below 40 is
 * a personal code, old (the day of birth) or new (32...). Company numbers start
 * at 40.
 */
export const isPersonalCode = ({ id }: { id: string | null }): boolean => {
  const number = id === null ? '' : registrationNumber({ id });
  return LATVIAN_ID_PATTERN.test(number) && Number(number.slice(0, 2)) < FIRST_COMPANY_PREFIX;
};

interface Party {
  companyId: string | null;
  countryCode: string | null;
  isNaturalPerson: boolean;
}

/** A personal number of Estonia or Lithuania: only in those two are the digits read so. */
const isNeighbourPersonalNumber = ({ companyId, countryCode }: Party): boolean =>
  companyId !== null &&
  ELEVEN_DIGIT_PERSON_COUNTRIES.some((country) => country === countryCode) &&
  NEIGHBOUR_PERSONAL_NUMBER.test(registrationNumber({ id: companyId }));

/**
 * A person (N4) when the feed says so, or the id is a personal code, whatever
 * the country, or a personal number of the winner's own country; else a foreign
 * company when the country is not Latvia.
 */
export const classifyWinner = ({ party }: { party: Party }): WinnerKind => {
  const personal = isPersonalCode({ id: party.companyId }) || isNeighbourPersonalNumber(party);
  if (party.isNaturalPerson || personal) return 'person';
  return party.countryCode === 'LVA' || party.countryCode === null ? 'company' : 'foreign';
};
