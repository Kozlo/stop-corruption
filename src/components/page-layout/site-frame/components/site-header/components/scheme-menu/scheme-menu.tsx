'use client';

import { IconButton, Menu } from '@nativefirst/ui';
import { useSchemeOptions } from '@/hooks/scheme-options.hook';

const DRAWINGS = {
  auto: 'M5 4h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 20h8M12 16v4',
  light:
    'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8ZM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  dark: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
} as const;

/** The drawing of a scheme, as `SchemeSwitch` draws it: a monitor, a sun, a moon. Decorative. */
const drawing = (scheme: keyof typeof DRAWINGS) => (
  <svg
    width="1.125em"
    height="1.125em"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={DRAWINGS[scheme]} />
  </svg>
);

/**
 * The colour scheme in the header's bar, as one icon button that opens a menu of the three
 * choices: the same choice as `SchemeChoice` in the phone menu, in the room of one button. It shows the scheme in effect and is named by it ("Colour scheme: Dark").
 */
export const SchemeMenu = () => {
  const { preference, label, options } = useSchemeOptions();
  return (
    <Menu
      align="end"
      trigger={<IconButton label={label}>{drawing(preference)}</IconButton>}
      items={options.map(({ scheme, label: name, current, select }) => ({
        key: scheme,
        label: name,
        icon: drawing(scheme),
        current,
        onSelect: select,
      }))}
    />
  );
};
