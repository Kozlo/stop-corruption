import { createTheme } from '@nativefirst/ui/tokens';

/**
 * The site's look: the design system's quiet one, with a deep teal accent in place of its indigo
 * (the owner's wish of 2026-12-16: no purple) and greys leaning the same way, faintly. The
 * accent is the main button, links, focus and the logo's tile; `createTheme` keeps each of them
 * readable in both schemes. The tab icons (`src/app/icon.svg`, `favicon.ico`, `apple-icon.png`)
 * hold the light scheme's main button colour as a fixed value: change them with it.
 */
export const siteTheme = createTheme({
  name: 'site',
  accent: { hue: 210, chroma: 0.1 },
  tint: { hue: 210, chroma: 0.008 },
});
