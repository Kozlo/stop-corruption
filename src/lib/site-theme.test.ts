import { contrastRatio, getContrastPairs, pickScheme } from '@nativefirst/ui/tokens';
import { describe, expect, it } from 'vitest';
import { siteTheme } from '@/lib/site-theme';

describe.each(['light', 'dark'] as const)('the site theme in %s', (scheme) => {
  it.each(getContrastPairs({ theme: pickScheme({ theme: siteTheme, scheme }) }))(
    '$name',
    ({ foreground, background, minimum }) => {
      expect(contrastRatio({ foreground, background })).toBeGreaterThanOrEqual(minimum);
    }
  );
});
