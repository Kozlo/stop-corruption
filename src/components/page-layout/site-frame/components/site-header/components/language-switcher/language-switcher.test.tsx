import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { LanguageSwitcher } from './language-switcher';

vi.mock('next/navigation', () => ({ usePathname: () => '/en/about' }));

const openedHrefs = (): Array<string | null> => {
  fireEvent.click(screen.getByRole('button', { name: /Language/ }));
  return screen.getAllByRole('link').map((link) => link.getAttribute('href'));
};

describe('LanguageSwitcher', () => {
  it('links each language to the same page with the query kept', () => {
    render(<LanguageSwitcher label="Language" locale="en" search="?winner=x" />);
    expect(openedHrefs()).toEqual([
      '/lv/about?winner=x',
      '/en/about?winner=x',
      '/ru/about?winner=x',
    ]);
  });

  it('adds nothing to the links when the query is empty', () => {
    render(<LanguageSwitcher label="Language" locale="en" search="" />);
    expect(openedHrefs()).toEqual(['/lv/about', '/en/about', '/ru/about']);
  });

  it('as a switch shows every language at once, the query kept and the current one marked', () => {
    render(<LanguageSwitcher label="Language" locale="en" search="?winner=x" variant="switch" />);
    expect(screen.queryByRole('button', { name: /Language/ })).toBeNull();
    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/lv/about?winner=x',
      '/en/about?winner=x',
      '/ru/about?winner=x',
    ]);
    expect(links.map((link) => link.getAttribute('aria-current'))).toEqual([null, 'true', null]);
  });
});
