import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ViewCard } from './view-card';
import { en } from '@/lib/i18n/en';

describe('ViewCard', () => {
  it('names the view and how well tested it is, can be linked to, and holds its action', () => {
    render(
      <ViewCard id="limit" strength="pattern" action={<span>the action</span>} text={en.views} />
    );
    expect(screen.getByRole('heading', { name: en.views.items.limit.title })).toBeTruthy();
    expect(screen.getByText(en.views.strengths.pattern)).toBeTruthy();
    expect(screen.getByText(en.views.items.limit.summary)).toBeTruthy();
    expect(screen.getByRole('button', { name: en.views.more })).toBeTruthy();
    // The full text is folded, not left out.
    expect(screen.getByText(en.views.items.limit.innocent)).toBeTruthy();
    expect(screen.getByText('the action')).toBeTruthy();
    expect(document.getElementById('limit')).not.toBeNull();
  });
});
