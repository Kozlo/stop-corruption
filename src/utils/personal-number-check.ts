/** The digits times 1, 2, ... 9, 1, ... from `first` on, added up, modulo 11. */
const remainder = ({ digits, first }: { digits: string; first: number }): number =>
  [...digits].reduce((sum, digit, i) => sum + Number(digit) * (((i + first - 1) % 9) + 1), 0) % 11;

/**
 * Whether the last digit of an 11-digit number is the check digit of a personal
 * number of Estonia or Lithuania. Both count it the same way: weights from 1 on,
 * and from 3 on when that gives 10; a second 10 is written 0. (The OECD's page on
 * Lithuania's tax numbers has the rule; python-stdnum's `ee.ik` and `lt.asmens`
 * share one function for it.)
 */
export const hasPersonalCheckDigit = ({ number }: { number: string }): boolean => {
  const digits = number.slice(0, 10);
  const once = remainder({ digits, first: 1 });
  const check = once === 10 ? remainder({ digits, first: 3 }) % 10 : once;
  return number.slice(10) === String(check);
};
