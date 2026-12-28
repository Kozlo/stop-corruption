import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { FormEvent } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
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

  it('has a submit button in the page as sent, for a visitor with no script, and none once it has hydrated', () => {
    const page = document.createElement('div');
    page.innerHTML = renderToString(<AwardsSort text={en.awards.sort} query={query} />);
    const button = page.querySelector('button[type="submit"]');
    expect(button?.textContent).toBe(en.awards.sort.apply);

    render(<AwardsSort text={en.awards.sort} query={query} />);
    expect(screen.queryByRole('button', { name: en.awards.sort.apply })).toBeNull();
  });

  it('sends the form when an order typed on the closed field is left, once, and not before', async () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <AwardsSort text={en.awards.sort} query={query} />
        <button type="button">after</button>
      </form>
    );
    const field = screen.getByRole('combobox', { name: en.awards.sort.label });
    const after = screen.getByRole('button', { name: 'after' });
    const select = document.querySelector('select[name="order"]') as HTMLSelectElement;
    act(() => field.focus());
    fireEvent.change(select, { target: { value: 'offers-asc' } });
    expect(onSubmit).not.toHaveBeenCalled();
    act(() => after.focus());
    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));

    // Leaving the field again, with nothing new chosen, sends nothing.
    const left = vi.fn();
    select.addEventListener('focusout', left);
    act(() => field.focus());
    act(() => after.focus());
    await waitFor(() => expect(left).toHaveBeenCalled());
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
