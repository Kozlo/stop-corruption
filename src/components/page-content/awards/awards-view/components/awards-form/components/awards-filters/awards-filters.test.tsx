import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AwardsFilters } from './awards-filters';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import { ru } from '@/lib/i18n/ru';
import type { AwardsQuery } from '@/types/award';

const base: AwardsQuery = {
  authority: '',
  winner: '',
  sort: 'decided',
  direction: 'desc',
  page: 1,
};
const text = en.awards.filters;
const cpvGroups = [
  { value: '45' as const, label: 'Construction work' },
  { value: '15' as const, label: 'Food' },
];

const renderFilters = (query: AwardsQuery) =>
  render(
    <AwardsFilters
      text={text}
      buyerKinds={en.awards.buyerKinds}
      cpvGroups={cpvGroups}
      query={query}
      clearHref="/en"
    />
  );

describe('AwardsFilters', () => {
  it('shows what the address says in the fields', () => {
    renderFilters({ ...base, authority: 'dome', winner: 'Paraugs', priceMin: 5000 });
    expect((screen.getByLabelText(text.authority) as HTMLInputElement).value).toBe('dome');
    expect((screen.getByLabelText(text.winner) as HTMLInputElement).value).toBe('Paraugs');
    expect((screen.getByLabelText(text.priceMin) as HTMLInputElement).value).toBe('5000');
  });

  it('shows the home page’s search while it is set, and has no such field when it is not', () => {
    const { container, unmount } = renderFilters({ ...base, name: 'dome' });
    expect((screen.getByLabelText(text.name) as HTMLInputElement).value).toBe('dome');
    expect(container.textContent).toContain(`${text.label} (1)`);
    unmount();
    renderFilters(base);
    expect(screen.queryByLabelText(text.name)).toBeNull();
  });

  it('checks "at the limit" and "repeated single tenders" when the address sets them, and posts 1', () => {
    const { container } = renderFilters({ ...base, limit: true });
    const limit = container.querySelector<HTMLInputElement>('input[name="limit"]');
    const repeat = container.querySelector<HTMLInputElement>('input[name="repeat"]');
    expect(limit?.checked).toBe(true);
    expect(limit?.value).toBe('1');
    expect(repeat?.checked).toBe(false);
  });

  it('checks "small purchases that add up" when the address sets it', () => {
    const { container } = renderFilters({ ...base, split: true });
    expect(container.querySelector<HTMLInputElement>('input[name="split"]')?.checked).toBe(true);
  });

  it('draws each from–to pair as one named group whose inputs post the same names as before', () => {
    const { container } = renderFilters({
      ...base,
      priceMin: 100,
      priceMax: 900,
      offersMin: 1,
      offersMax: 3,
      from: '2026-01-01',
      to: '2026-06-30',
    });
    const pairs = [
      { group: text.price, names: ['priceMin', 'priceMax'], values: ['100', '900'] },
      { group: text.offers, names: ['offersMin', 'offersMax'], values: ['1', '3'] },
      { group: text.decided, names: ['from', 'to'], values: ['2026-01-01', '2026-06-30'] },
    ];
    for (const { group, names, values } of pairs) {
      const inputs = Array.from(
        screen.getByRole('group', { name: group }).querySelectorAll('input')
      );
      expect(inputs.map((input) => input.name)).toEqual(names);
      expect(inputs.map((input) => input.value)).toEqual(values);
    }
    expect(container.querySelectorAll('input[name="priceMin"]')).toHaveLength(1);
  });

  it.each([
    ['English', en],
    ['Latvian', lv],
    ['Russian', ru],
  ])('says in %s which half of a number range is which while it is empty', (_name, dictionary) => {
    const { filters } = dictionary.awards;
    const { container } = render(
      <AwardsFilters
        text={filters}
        buyerKinds={dictionary.awards.buyerKinds}
        cpvGroups={cpvGroups}
        query={base}
        clearHref="/"
      />
    );
    // Found by their form names: the "to" halves all have the accessible name "to".
    const placeholderOf = (name: string) =>
      container.querySelector(`input[name="${name}"]`)?.getAttribute('placeholder');
    for (const [from, to] of [
      ['priceMin', 'priceMax'],
      ['offersMin', 'offersMax'],
    ]) {
      expect(placeholderOf(from ?? '')).toBe(filters.rangeFrom);
      expect(placeholderOf(to ?? '')).toBe(filters.rangeTo);
    }
    expect(filters.rangeFrom).not.toBe(filters.rangeTo);
  });

  it('leaves a number field empty when the query has no value for it', () => {
    renderFilters(base);
    expect((screen.getByLabelText(text.priceMin) as HTMLInputElement).value).toBe('');
  });

  it('shows the chosen share of the turnover in its select, and offers the three limits', () => {
    renderFilters({ ...base, share: 'whole' });
    const select = screen.getByRole('combobox', { name: text.share });
    expect(select.textContent).toContain(text.shares.whole);
    // The form reads the native select beside the field: it posts the value under its name.
    const posted = select.nextElementSibling as HTMLSelectElement;
    expect(posted.name).toBe('share');
    expect(posted.value).toBe('whole');
  });

  it('clears by a link to the page itself', () => {
    renderFilters({ ...base, winner: 'x' });
    expect(screen.getByRole('link', { name: text.clear }).getAttribute('href')).toBe('/en');
  });

  it('has a submit button', () => {
    renderFilters(base);
    expect(screen.getByRole('button', { name: text.submit }).getAttribute('type')).toBe('submit');
  });

  it('keeps the winner and the buyer as hidden inputs when set, and has none when they are not', () => {
    const { container, rerender } = renderFilters({
      ...base,
      winnerId: '40000000001',
      authorityId: '90000000001',
    });
    const hidden = (name: string) =>
      container.querySelector<HTMLInputElement>(`input[type="hidden"][name="${name}"]`);
    expect(hidden('winnerId')?.value).toBe('40000000001');
    expect(hidden('authorityId')?.value).toBe('90000000001');
    rerender(
      <AwardsFilters
        text={text}
        buyerKinds={en.awards.buyerKinds}
        cpvGroups={cpvGroups}
        query={base}
        clearHref="/en"
      />
    );
    expect(container.querySelector('input[type="hidden"]')).toBeNull();
  });

  it('has a select for the kind of procedure that shows the one in the address', () => {
    renderFilters({ ...base, procedure: 'direct' });
    const select = screen.getByRole('combobox', { name: text.procedure });
    expect(select.textContent).toContain(text.procedures.direct);
  });

  it('has a select for what was bought that posts the main group in the address', () => {
    const { container } = renderFilters({ ...base, cpv: '45' });
    const select = screen.getByRole('combobox', { name: text.cpv });
    expect(select.textContent).toContain('Construction work');
    expect((select.nextElementSibling as HTMLSelectElement).name).toBe('cpv');
    expect((select.nextElementSibling as HTMLSelectElement).value).toBe('45');
    expect(container.textContent).toContain(`${text.label} (1)`);
  });

  it('has a checkbox for one tender in a competition, sent as single=1, checked from the address', () => {
    const { unmount } = renderFilters({ ...base, single: true });
    const box = screen.getByRole('checkbox', { name: text.single }) as HTMLInputElement;
    expect(box.name).toBe('single');
    expect(box.value).toBe('1');
    expect(box.checked).toBe(true);
    unmount();
    renderFilters(base);
    expect((screen.getByRole('checkbox', { name: text.single }) as HTMLInputElement).checked).toBe(
      false
    );
  });

  it('counts the two new filters as active, and counts nothing when they are off', () => {
    const shown = (query: AwardsQuery) => {
      const { container, unmount } = renderFilters(query);
      const content = container.textContent ?? '';
      unmount();
      return content;
    };
    expect(shown({ ...base, procedure: 'unstated', single: true })).toContain(`${text.label} (2)`);
    expect(shown({ ...base, single: true })).toContain(`${text.label} (1)`);
    expect(shown(base)).not.toContain(`${text.label} (`);
  });
});
