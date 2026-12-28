import { act, fireEvent, render, screen } from '@testing-library/react';
import type { FormEvent } from 'react';
import { hydrateRoot } from 'react-dom/client';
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

  it('brings the button back for an order typed on the closed field, and sends nothing by itself', () => {
    const onSubmit = vi.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <AwardsSort text={en.awards.sort} query={query} />
      </form>
    );
    const select = document.querySelector('select[name="order"]') as HTMLSelectElement;
    fireEvent.change(select, { target: { value: 'offers-asc' } });
    fireEvent.blur(select);
    expect(onSubmit).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: en.awards.sort.apply }));
    expect(onSubmit).toHaveBeenCalledTimes(1);

    // Back at the order the list is in, there is nothing to send.
    fireEvent.change(select, { target: { value: 'price-asc' } });
    expect(screen.queryByRole('button', { name: en.awards.sort.apply })).toBeNull();
  });

  it('keeps the button when an order was picked before the page had hydrated', async () => {
    const page = document.createElement('div');
    document.body.append(page);
    page.innerHTML = renderToString(<AwardsSort text={en.awards.sort} query={query} />);
    const select = page.querySelector('select[name="order"]') as HTMLSelectElement;
    select.value = 'offers-asc';
    const root = await act(async () =>
      hydrateRoot(page, <AwardsSort text={en.awards.sort} query={query} />)
    );
    expect(page.querySelector('button[type="submit"]')?.textContent).toBe(en.awards.sort.apply);
    act(() => root.unmount());
    page.remove();
  });
});
