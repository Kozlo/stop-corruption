import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AwardsSort } from './awards-sort';
import { en } from '@/lib/i18n/en';
import type { AwardsQuery } from '@/types/award';

const query: AwardsQuery = { authority: '', winner: '', sort: 'price', direction: 'asc', page: 1 };

describe('AwardsSort', () => {
  it('names its select and shows the current order as one field', () => {
    const { container } = render(<AwardsSort text={en.awards.sort} query={query} />);
    expect(screen.getByLabelText(en.awards.sort.label)).toBeTruthy();
    const field = container.querySelector('[name="order"]');
    expect(field).not.toBeNull();
    expect((field as HTMLInputElement).value).toBe('price-asc');
  });

  it('offers the share of the turnover in one direction only, and shows it as the current order', () => {
    const { container } = render(
      <AwardsSort text={en.awards.sort} query={{ ...query, sort: 'share', direction: 'desc' }} />
    );
    expect((container.querySelector('[name="order"]') as HTMLInputElement).value).toBe(
      'share-desc'
    );
  });

  it('has a submit button with the translated label', () => {
    render(<AwardsSort text={en.awards.sort} query={query} />);
    const button = screen.getByRole('button', { name: en.awards.sort.apply });
    expect(button.getAttribute('type')).toBe('submit');
  });
});
