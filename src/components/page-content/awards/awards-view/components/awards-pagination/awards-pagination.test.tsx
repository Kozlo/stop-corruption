import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AwardsPagination } from './awards-pagination';
import { en } from '@/lib/i18n/en';

const text = en.awards.pagination;

describe('AwardsPagination', () => {
  it('keeps the filters in every page link', () => {
    render(
      <AwardsPagination
        text={text}
        basePath="/en"
        params={{ winner: 'Dzintars', sort: 'price', direction: 'asc' }}
        page={2}
        pageCount={5}
      />
    );
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThanOrEqual(4);
    for (const link of links) {
      const href = link.getAttribute('href') ?? '';
      expect(href).toContain('winner=Dzintars');
      expect(href).toContain('direction=asc');
    }
  });

  it('leaves page 1 out of the address and names the other pages in it', () => {
    render(
      <AwardsPagination
        text={text}
        basePath="/en"
        params={{ winner: 'x' }}
        page={2}
        pageCount={3}
      />
    );
    const first = screen.getByRole('link', { name: 'Go to page 1' });
    expect(first.getAttribute('href')).toBe('/en?winner=x');
    const third = screen.getByRole('link', { name: 'Go to page 3' });
    expect(third.getAttribute('href')).toContain('page=3');
  });

  it('marks the current page and names previous and next', () => {
    render(<AwardsPagination text={text} basePath="/en" params={{}} page={2} pageCount={3} />);
    expect(screen.getByRole('link', { name: text.previous }).getAttribute('href')).toBe('/en');
    expect(screen.getByRole('link', { name: text.next }).getAttribute('href')).toBe('/en?page=3');
    expect(screen.getByText('2').closest('[aria-current]')).not.toBeNull();
  });
});
