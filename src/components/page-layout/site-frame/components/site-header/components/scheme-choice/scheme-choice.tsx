'use client';

import { RadioGroup } from '@nativefirst/ui';
import { useSchemeOptions } from '@/hooks/scheme-options.hook';

/**
 * The colour scheme in the foot of the phone menu: the three choices at once, one to a line, so
 * each has room for its whole name. In the package's `SchemeSwitch` the three share one tray, and
 * at a phone's width their names broke inside a word.
 */
export const SchemeChoice = () => {
  const { preference, groupLabel, options } = useSchemeOptions();
  return (
    <RadioGroup
      label={groupLabel}
      name="scheme"
      options={options.map(({ scheme, label }) => ({ value: scheme, label }))}
      value={preference}
      onChange={({ target }) => options.find(({ scheme }) => scheme === target.value)?.select()}
    />
  );
};
