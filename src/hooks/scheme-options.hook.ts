import { useSchemePreference, useUi } from '@nativefirst/ui';

type Scheme = ReturnType<typeof useSchemePreference>['preference'];

const SCHEMES: Scheme[] = ['auto', 'light', 'dark'];

/**
 * The colour scheme for the header's two controls, the bar's menu and the phone menu's choices:
 * the visitor's choice (kept by the design system, so both stay in step) and the words for each
 * choice, from `UiProvider`'s labels with the design system's English defaults.
 */
export const useSchemeOptions = () => {
  const { preference, setPreference } = useSchemePreference();
  const { labels } = useUi();
  const names: Record<Scheme, string> = {
    auto: labels.schemeSystem ?? 'System',
    light: labels.schemeLight ?? 'Light',
    dark: labels.schemeDark ?? 'Dark',
  };
  const groupLabel = labels.scheme ?? 'Colour scheme';
  return {
    preference,
    groupLabel,
    label: `${groupLabel}: ${names[preference]}`,
    options: SCHEMES.map((scheme) => ({
      scheme,
      label: names[scheme],
      current: scheme === preference,
      select: () => setPreference(scheme),
    })),
  };
};
