import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteLogo } from './site-logo';

describe('SiteLogo', () => {
  it.each([false, true])(
    'is named by the site name, with the mark hidden from assistive technology (markOnly: %s)',
    (markOnly) => {
      const { container } = render(<SiteLogo name="Anti-Corruption" markOnly={markOnly} />);
      expect(container.textContent).toBe('Anti-Corruption');
      expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
    }
  );

  it('shows the name beside the mark, and hides it from sight only when the mark stands alone', () => {
    const hidden = (markOnly: boolean) =>
      render(<SiteLogo name="Anti-Corruption" markOnly={markOnly} />).container.querySelector(
        '.ds-visually-hidden'
      );
    expect(hidden(false)).toBeNull();
    expect(hidden(true)?.textContent).toBe('Anti-Corruption');
  });
});
