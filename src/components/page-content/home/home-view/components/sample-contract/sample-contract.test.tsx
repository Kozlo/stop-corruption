import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SampleContract } from './sample-contract';
import { en } from '@/lib/i18n/en';

describe('SampleContract', () => {
  it('shows the list’s own marks, the age made from its template', () => {
    render(<SampleContract text={en.home.sample} table={en.awards.table} />);
    expect(screen.getByText(en.awards.table.atLimit)).toBeTruthy();
    expect(screen.getByText(en.awards.table.oneTender)).toBeTruthy();
    expect(screen.getByText('7 mo. old')).toBeTruthy();
  });

  it('says in its caption that it is made up', () => {
    render(<SampleContract text={en.home.sample} table={en.awards.table} />);
    expect(screen.getByText(en.home.sample.label).closest('figcaption')).not.toBeNull();
  });
});
