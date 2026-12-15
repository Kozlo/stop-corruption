import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MarkCard } from './mark-card';

describe('MarkCard', () => {
  it('keeps every paragraph of the full explanation, behind "The details"', () => {
    const { container } = render(
      <MarkCard
        title="The winner’s age"
        summary="Marked under two years."
        diagram={<p>picture</p>}
        example={<span>7 mo. old</span>}
        details={['First paragraph.', 'Second paragraph.']}
        labels={{ inList: 'In the list', details: 'The details' }}
      />
    );
    expect(screen.getByRole('heading', { level: 3, name: 'The winner’s age' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'The details' })).toBeTruthy();
    expect(container.textContent).toContain('First paragraph.');
    expect(container.textContent).toContain('Second paragraph.');
  });
});
