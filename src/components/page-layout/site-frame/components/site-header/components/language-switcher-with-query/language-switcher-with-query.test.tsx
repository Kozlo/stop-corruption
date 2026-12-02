import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LanguageSwitcherWithQuery } from './language-switcher-with-query';

const address = vi.hoisted(() => ({ search: '' }));

vi.mock('next/navigation', () => ({
  usePathname: () => '/en',
  useSearchParams: () => new URLSearchParams(address.search),
}));

const openedHrefs = (): Array<string | null> => {
  fireEvent.click(screen.getByRole('button', { name: /Language/ }));
  return screen.getAllByRole('link').map((link) => link.getAttribute('href'));
};

describe('LanguageSwitcherWithQuery', () => {
  it('keeps the address query string in every language link', () => {
    address.search = 'winner=Dzintars&page=2';
    render(<LanguageSwitcherWithQuery label="Language" locale="en" />);
    expect(openedHrefs()).toEqual([
      '/lv?winner=Dzintars&page=2',
      '/en?winner=Dzintars&page=2',
      '/ru?winner=Dzintars&page=2',
    ]);
  });

  it('adds no question mark when the address has no query', () => {
    address.search = '';
    render(<LanguageSwitcherWithQuery label="Language" locale="en" />);
    expect(openedHrefs()).toEqual(['/lv', '/en', '/ru']);
  });
});
