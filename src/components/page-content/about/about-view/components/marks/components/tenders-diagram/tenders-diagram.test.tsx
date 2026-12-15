import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TendersDiagram } from './tenders-diagram';
import { en } from '@/lib/i18n/en';

describe('TendersDiagram', () => {
  it('draws one tender and four, and captions them in words', () => {
    const { container } = render(<TendersDiagram text={en.about.marks.tenders.diagram} />);
    expect(container.querySelectorAll('svg')).toHaveLength(5);
    expect(container.querySelector('figcaption')?.textContent).toBe(
      en.about.marks.tenders.diagram.label
    );
  });
});
