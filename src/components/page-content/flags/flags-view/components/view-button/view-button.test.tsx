import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ViewButton } from './view-button';
import { en } from '@/lib/i18n/en';
import { lv } from '@/lib/i18n/lv';
import { ru } from '@/lib/i18n/ru';

describe('ViewButton', () => {
  it('names the count in the language’s plural, and links to the view', () => {
    render(<ViewButton count={143} href="/en?limit=1" locale="en" text={en.views} />);
    expect(screen.getByRole('link', { name: 'Show 143 contracts' }).getAttribute('href')).toBe(
      '/en?limit=1'
    );
  });

  it('uses Latvian and Russian forms for 21 and 5', () => {
    render(<ViewButton count={21} href="/lv" locale="lv" text={lv.views} />);
    expect(screen.getByRole('link', { name: 'Rādīt 21 līgumu' })).toBeTruthy();
    render(<ViewButton count={5} href="/ru" locale="ru" text={ru.views} />);
    expect(screen.getByRole('link', { name: 'Показать 5 договоров' })).toBeTruthy();
  });

  it('names no number while the count loads', () => {
    render(<ViewButton count={null} href="/en" locale="en" text={en.views} />);
    expect(screen.getByRole('link', { name: en.views.openUncounted })).toBeTruthy();
  });
});
