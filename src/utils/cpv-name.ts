import { CPV_GROUPS } from '@/constants/awards';
import type { CpvGroup } from '@/types/award';
import type { CpvNames } from '@/types/cpv';

const CODE_LENGTH = 8;
const GROUP_LENGTH = 2;

/**
 * What a code (`39298000-7`, its check digit optional) is called: its own name, or else that of
 * the nearest group above it that has one, since each digit less is a wider group. Null for no
 * code, or for text that is not one.
 */
export const cpvName = ({
  code,
  names,
}: {
  code: string | null;
  names: CpvNames;
}): string | null => {
  const digits = /^(\d{8})(-\d)?$/.exec(code ?? '')?.[1];
  if (digits === undefined) return null;
  for (let kept = CODE_LENGTH; kept >= GROUP_LENGTH; kept -= 1) {
    const name = names[digits.slice(0, kept).padEnd(CODE_LENGTH, '0')];
    if (name !== undefined) return name;
  }
  return null;
};

/** The main groups with their names, in the language's alphabetical order: the filter's options. */
export const cpvGroupOptions = ({
  names,
  locale,
}: {
  names: CpvNames;
  locale: string;
}): Array<{ value: CpvGroup; label: string }> =>
  CPV_GROUPS.map((value) => ({
    value,
    label: cpvName({ code: `${value}000000`, names }) ?? value,
  })).sort((first, second) => first.label.localeCompare(second.label, locale));
