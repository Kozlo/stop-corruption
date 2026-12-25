'use client';

import { RadioGroup } from '@nativefirst/ui';
import { useSchemeOptions } from '@/hooks/scheme-options.hook';

/**
 * The colour scheme in the foot of the phone menu: the three choices at once, one to a line, so
 * each has room for its whole name. In the package's `SchemeSwitch` the three share one tray, and
 * at a phone's width their names broke inside a word. On a short screen (a phone held sideways)
 * they share lines (`scheme-choice`, globals.css): the foot is pinned, and its height is taken
 * from the menu's links.
 */
export const SchemeChoice = () => {
  const { preference, groupLabel, options } = useSchemeOptions();
  return (
    <RadioGroup
      className="scheme-choice"
      label={groupLabel}
      name="scheme"
      options={options.map(({ scheme, label }) => ({ value: scheme, label }))}
      value={preference}
      onChange={({ target }) => options.find(({ scheme }) => scheme === target.value)?.select()}
    />
  );
};
