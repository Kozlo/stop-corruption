import { LATVIAN_ID_PATTERN } from '@/constants/import';
import { isPersonalCode } from '@/utils/classify-winner';
import { registrationNumber } from '@/utils/registration-number';

/**
 * What a buyer's registration number can look like, as the import stores it:
 * `organizationData.identifier` is any text in the notice, never a personal
 * code (those buyers are stored with no name and no number). A Latvian body has
 * 11 digits; a foreign one can have letters and dashes. Anything longer or with
 * other characters is not an id the list holds.
 */
const AUTHORITY_ID_PATTERN = /^[0-9A-Za-z][0-9A-Za-z-]{0,19}$/;

/**
 * A winner's id for the list's exact filter: a Latvian company's 11 digits. A
 * personal code is refused here too: the list never holds one, and a view of
 * "this number" must not become a way to ask about a person.
 */
export const isWinnerId = ({ id }: { id: string }): boolean =>
  LATVIAN_ID_PATTERN.test(id) && !isPersonalCode({ id });

/**
 * A buyer's number for the list's exact filter: never a personal code, however
 * it is spaced, and a Latvian number only as its eleven digits, which is how the
 * filter reads it and how the import stores it.
 */
export const isAuthorityId = ({ id }: { id: string }): boolean =>
  AUTHORITY_ID_PATTERN.test(id) && !isPersonalCode({ id }) && registrationNumber({ id }) === id;
