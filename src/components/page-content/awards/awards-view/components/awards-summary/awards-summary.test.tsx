import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AwardsSummary } from './awards-summary';
import { AwardsFormContext } from '@/lib/awards-form-context';

const renderSummary = ({
  pending,
  submitted,
  announced = () => undefined,
}: {
  pending: boolean;
  submitted: boolean;
  announced?: () => void;
}) =>
  render(
    <AwardsFormContext value={{ pending, submitted, announced }}>
      <AwardsSummary count="12 contracts" loading="Loading contracts…" />
    </AwardsFormContext>
  );

describe('AwardsSummary', () => {
  it('shows the count when nothing is pending', () => {
    const { container } = renderSummary({ pending: false, submitted: false });
    expect(container.textContent).toBe('12 contracts');
  });

  it('says it is loading while a new query is pending', () => {
    const { container } = renderSummary({ pending: true, submitted: true });
    expect(container.textContent).toBe('Loading contracts…');
  });

  it('takes focus once the answer to a submit is in, and says so', () => {
    const announced = vi.fn();
    renderSummary({ pending: false, submitted: true, announced });
    expect(document.activeElement?.textContent).toBe('12 contracts');
    expect(announced).toHaveBeenCalledTimes(1);
  });

  it('leaves the focus where the visitor has gone on to', () => {
    const elsewhere = document.createElement('button');
    document.body.append(elsewhere);
    elsewhere.focus();
    renderSummary({ pending: false, submitted: true });
    expect(document.activeElement).toBe(elsewhere);
    elsewhere.remove();
  });

  it('does not take focus while the answer is still pending', () => {
    const announced = vi.fn();
    renderSummary({ pending: true, submitted: true, announced });
    expect(document.activeElement).toBe(document.body);
    expect(announced).not.toHaveBeenCalled();
  });

  it('does not take focus when the form was not just sent', () => {
    renderSummary({ pending: false, submitted: false });
    expect(screen.getByText('12 contracts')).not.toBe(document.activeElement);
  });
});
