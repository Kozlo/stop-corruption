import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeSearch } from './home-search';
import { lv } from '@/lib/i18n/lv';

describe('HomeSearch', () => {
  it('sends its one named field to the list in the page’s language, as a plain GET', () => {
    render(<HomeSearch action="/lv/contracts" text={lv.home.hero.search} />);
    const form = screen.getByRole('search') as HTMLFormElement;
    expect(form.getAttribute('action')).toBe('/lv/contracts');
    expect(form.method).toBe('get');
    const field = screen.getByRole('searchbox', { name: lv.home.hero.search.label });
    expect(field.getAttribute('name')).toBe('name');
    expect(
      screen.getByRole('button', { name: lv.home.hero.search.submit }).getAttribute('type')
    ).toBe('submit');
  });
});
