import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SiteLogo } from './site-logo';

describe('SiteLogo', () => {
  it('is named by the site name alone: the mark is hidden from assistive technology', () => {
    const { container } = render(<SiteLogo name="Anti-Corruption Database" />);
    expect(container.textContent).toBe('Anti-Corruption Database');
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true');
  });
});
