import {
  ELEVEN_DIGIT_PERSON_COUNTRIES,
  FIRST_COMPANY_PREFIX,
  LATVIAN_ID_PATTERN,
  NEIGHBOUR_PERSONAL_NUMBER,
  PARTED_PERSONAL_CODE,
  PERSONAL_CODE_IN_WORDS,
} from '@/constants/import';
import type { WinnerKind } from '@/types/award';
import { hasPersonalCheckDigit } from '@/utils/personal-number-check';
import { registrationNumber } from '@/utils/registration-number';

const startsBelowCompanies = (number: string): boolean =>
  LATVIAN_ID_PATTERN.test(number) && Number(number.slice(0, 2)) < FIRST_COMPANY_PREFIX;

/**
 * An 11-digit id, however it is spaced, whose first two digits are below 40 is
 * a personal code, old (the day of birth) or new (32...). Company numbers start
 * at 40. The code may also stand among other words, or with another sign between
 * its two parts.
 */
export const isPersonalCode = ({ id }: { id: string | null }): boolean =>
  id !== null &&
  (startsBelowCompanies(registrationNumber({ id })) ||
    PARTED_PERSONAL_CODE.test(id) ||
    PERSONAL_CODE_IN_WORDS.test(id));

interface Party {
  companyId: string | null;
  countryCode: string | null;
  isNaturalPerson: boolean;
}

/**
 * Whether a winner's number is looked at as a Latvian one in any spelling: the
 * winner is from Latvia, from nowhere the notice says, or from Estonia or
 * Lithuania. Elsewhere eleven digits with spaces are a company's number (France,
 * Australia), and it is read and stored as it is written.
 */
export const readsAsLatvian = ({ countryCode }: Pick<Party, 'countryCode'>): boolean =>
  countryCode === null || countryCode === 'LVA' || ELEVEN_DIGIT_PERSON_COUNTRIES.has(countryCode);

/** A personal number of Estonia or Lithuania: only in those two are the digits read so. */
const isNeighbourPersonalNumber = ({ id }: { id: string }): boolean => {
  const number = registrationNumber({ id });
  return NEIGHBOUR_PERSONAL_NUMBER.test(number) && hasPersonalCheckDigit({ number });
};

/** Whether the id is a person's, as such numbers are written in the winner's country. */
const isPersonsNumber = ({ id, countryCode }: { id: string; countryCode: string | null }) => {
  if (!readsAsLatvian({ countryCode })) {
    return startsBelowCompanies(id) || PARTED_PERSONAL_CODE.test(id);
  }
  const ownCode = ELEVEN_DIGIT_PERSON_COUNTRIES.get(countryCode ?? '');
  if (ownCode === undefined) return isPersonalCode({ id });
  const number = id.replace(ownCode, '');
  return isPersonalCode({ id: number }) || isNeighbourPersonalNumber({ id: number });
};

/**
 * A person (N4) when the feed says so, or the id is a personal code, whatever
 * the country, or a personal number of the winner's own country; else a foreign
 * company when the country is not Latvia.
 */
export const classifyWinner = ({ party }: { party: Party }): WinnerKind => {
  const { companyId: id, countryCode } = party;
  if (party.isNaturalPerson || (id !== null && isPersonsNumber({ id, countryCode }))) {
    return 'person';
  }
  return countryCode === 'LVA' || countryCode === null ? 'company' : 'foreign';
};
