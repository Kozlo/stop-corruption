import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AgeDiagram } from './age-diagram';
import { en } from '@/lib/i18n/en';

describe('AgeDiagram', () => {
  it('says in its caption what it draws, and hides the drawing from assistive technology', () => {
    const { container } = render(<AgeDiagram text={en.about.marks.age.diagram} />);
    expect(container.querySelector('figcaption')?.textContent).toBe(
      en.about.marks.age.diagram.label
    );
    expect(container.querySelector('.sc-age')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('labels the scale in years from the registration', () => {
    const { container } = render(<AgeDiagram text={en.about.marks.age.diagram} />);
    const ticks = [...container.querySelectorAll('li')].map((tick) => [
      tick.textContent,
      tick.style.getPropertyValue('--sc-at'),
    ]);
    expect(ticks).toEqual([
      ['Registered', '0%'],
      ['1 y', '25%'],
      ['2 y', '50%'],
      ['3 y', '75%'],
      ['4 y', '100%'],
    ]);
  });
});
