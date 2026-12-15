import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TurnoverDiagram } from './turnover-diagram';
import { en } from '@/lib/i18n/en';

const text = en.about.marks.turnover.diagram;

describe('TurnoverDiagram', () => {
  it('captions both comparisons in words', () => {
    const { container } = render(<TurnoverDiagram locale="en" text={text} />);
    const captions = [...container.querySelectorAll('figcaption')].map((c) => c.textContent);
    expect(captions).toEqual([text.label, text.longLabel]);
  });

  it('draws the contract twice as long as the turnover, and the long contract in three years', () => {
    const { container } = render(<TurnoverDiagram locale="en" text={text} />);
    const sizes = [...container.querySelectorAll<HTMLElement>('.sc-rows__track')].map((track) =>
      track.style.getPropertyValue('--sc-size')
    );
    expect(sizes.slice(0, 2)).toEqual(['50%', '100%']);
    const parts = container.querySelectorAll('figure')[1]?.querySelectorAll('.sc-rows__row')[1];
    expect(parts?.querySelectorAll('.sc-rows__bar')).toHaveLength(3);
  });
});
