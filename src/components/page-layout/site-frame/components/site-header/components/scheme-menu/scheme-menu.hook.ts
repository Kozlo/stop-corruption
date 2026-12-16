import { useSchemePreference, useUi } from '@nativefirst/ui';

type Scheme = ReturnType<typeof useSchemePreference>['preference'];

const SCHEMES: Scheme[] = ['auto', 'light', 'dark'];

/**
 * The scheme menu's state: the visitor's choice (kept by the design system, as `SchemeSwitch`
 * keeps it, so both controls stay in step) and the words for each choice, from `UiProvider`'s
 * labels with the design system's English defaults.
 */
export const useSchemeMenu = () => {
  const { preference, setPreference } = useSchemePreference();
  const { labels } = useUi();
  const names: Record<Scheme, string> = {
    auto: labels.schemeSystem ?? 'System',
    light: labels.schemeLight ?? 'Light',
    dark: labels.schemeDark ?? 'Dark',
  };
  return {
    preference,
    label: `${labels.scheme ?? 'Colour scheme'}: ${names[preference]}`,
    options: SCHEMES.map((scheme) => ({
      scheme,
      label: names[scheme],
      current: scheme === preference,
      select: () => setPreference(scheme),
    })),
  };
};
