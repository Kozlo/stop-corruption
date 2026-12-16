import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SchemeMenu } from './scheme-menu';

describe('SchemeMenu', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.scheme;
  });

  it('names the button by the scheme in effect, the system one at first', () => {
    render(<SchemeMenu />);
    expect(screen.getByRole('button', { name: 'Colour scheme: System' })).toBeTruthy();
  });

  it('applies the chosen scheme and names the button by it', async () => {
    render(<SchemeMenu />);
    fireEvent.click(screen.getByRole('button', { name: 'Colour scheme: System' }));
    const dark = await screen.findByRole('menuitem', { name: 'Dark' });
    await act(async () => {
      fireEvent.click(dark);
    });
    expect(document.documentElement.dataset.scheme).toBe('dark');
    expect(screen.getByRole('button', { name: 'Colour scheme: Dark' })).toBeTruthy();
  });
});
