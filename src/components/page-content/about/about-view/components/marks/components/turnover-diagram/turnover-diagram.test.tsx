import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TurnoverDiagram } from './turnover-diagram';
import { en } from '@/lib/i18n/en';

const text = en.about.marks.turnover.diagram;

describe('TurnoverDiagram', () => {
  it('draws the contract twice as long as the turnover, captioned in words', () => {
    const { container } = render(<TurnoverDiagram kind="price" locale="en" text={text} />);
    expect(container.querySelector('figcaption')?.textContent).toBe(text.label);
    const sizes = [...container.querySelectorAll<HTMLElement>('.sc-rows__track')].map((track) =>
      track.style.getPropertyValue('--sc-size')
    );
    expect(sizes).toEqual(['50%', '100%']);
  });

  it('draws the long contract in three years, one of them set against the turnover', () => {
    const { container } = render(<TurnoverDiagram kind="term" locale="en" text={text} />);
    expect(container.querySelector('figcaption')?.textContent).toBe(text.longLabel);
    const whole = container.querySelectorAll('.sc-rows__row')[1];
    expect(whole?.querySelectorAll('.sc-rows__bar')).toHaveLength(3);
  });
});
