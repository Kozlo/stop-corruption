import { COUNTRY_BEFORE_NUMBER, LATVIAN_ID_PATTERN, NUMBER_SPACING } from '@/constants/import';

/**
 * A registration number as it is stored and compared. Notices write one Latvian
 * number in several ways (`40003000001`, `4000 300 0001`, `400030-00001`,
 * `LV40003000001`): each is its eleven digits. Any other text, a foreign number
 * for one, stays as it is written.
 */
export const registrationNumber = ({ id }: { id: string }): string => {
  const digits = id.replace(NUMBER_SPACING, '').replace(COUNTRY_BEFORE_NUMBER, '');
  return LATVIAN_ID_PATTERN.test(digits) ? digits : id;
};
