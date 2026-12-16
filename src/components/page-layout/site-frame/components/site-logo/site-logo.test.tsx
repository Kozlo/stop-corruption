import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteLogo } from './site-logo';

describe('SiteLogo', () => {
  it('is named by the site name alone: the mark is hidden from assistive technology', () => {
    const { container } = render(<SiteLogo name="Anti-Corruption" />);
    expect(container.textContent).toBe('Anti-Corruption');
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('reads an address as one name, its ending set apart only in colour', () => {
    const { container } = render(<SiteLogo name="Example-watch.lv" />);
    expect(container.textContent).toBe('Example-watch.lv');
    expect(container.querySelector('.sc-logo-ending')?.textContent).toBe('.lv');
  });
});
