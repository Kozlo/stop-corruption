import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SchemeChoice } from './scheme-choice';

const checked = (name: string) => screen.getByRole<HTMLInputElement>('radio', { name }).checked;

describe('SchemeChoice', () => {
  afterEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.scheme;
  });

  it('marks the system scheme at first, and the chosen one once it is applied', () => {
    render(<SchemeChoice />);
    expect(checked('System')).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(document.documentElement.dataset.scheme).toBe('dark');
    expect(checked('Dark')).toBe(true);
    expect(checked('System')).toBe(false);
  });
});
