import { createTheme, defineTheme, type SchemePreference } from '@nativefirst/ui/tokens';

/**
 * The scheme every page starts in: the visitor's own setting. `next.config.ts` reads it with the
 * theme, to let in the one `<style>` element that `UiProvider` writes from the two.
 */
export const SITE_SCHEME: SchemePreference = 'auto';

const tealAccent = createTheme({
  name: 'site',
  accent: { hue: 210, chroma: 0.1 },
  tint: { hue: 210, chroma: 0.008 },
});

/**
 * The site's look: the design system's quiet one, with a deep teal accent in place of its indigo
 * (the owner's choice of 2026-12-16: no purple) and greys leaning the same way, faintly. The
 * accent is the main button, links, focus and the logo's tile; `createTheme` keeps each of them
 * readable in both schemes. The tab icons (`src/app/icon.svg`, `favicon.ico`, `apple-icon.png`)
 * hold the light scheme's main button colour as a fixed value: change them with it.
 *
 * Links in the light scheme are a step darker than `createTheme` makes them (5.8:1 on white):
 * teal is a light hue, and beside near-black text in the table that link read as faint. They take
 * the main button's hover colour, the same teal a step darker (7.3:1), so they move with the
 * accent. `site-theme.test.ts` checks every pair in both schemes.
 */
export const siteTheme = defineTheme({
  name: 'site',
  extends: tealAccent,
  overrides: { color: { text: { link: tealAccent.color.action.primary.bgHover } } },
});
