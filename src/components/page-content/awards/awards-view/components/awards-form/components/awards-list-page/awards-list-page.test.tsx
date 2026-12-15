import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { AwardsListPage } from './awards-list-page';
import { AwardsFormContext } from '@/lib/awards-form-context';

const page = ({ pending, status }: { pending: boolean; status: 'ready' | 'empty' }) => (
  <AwardsFormContext value={{ pending, submitted: false, announced: () => undefined }}>
    <AwardsListPage title="Contracts" resultsLabel="Results" status={status} empty={<p>None</p>}>
      <p>Row</p>
    </AwardsListPage>
  </AwardsFormContext>
);

describe('AwardsListPage', () => {
  it('keeps the rows and marks the results busy while a new query is pending', () => {
    render(page({ pending: true, status: 'ready' }));
    expect(screen.getByText('Row')).toBeTruthy();
    expect(screen.getByRole('region', { name: 'Results' }).getAttribute('aria-busy')).toBe('true');
  });

  it('is not busy when nothing is pending', () => {
    render(page({ pending: false, status: 'ready' }));
    expect(screen.getByRole('region', { name: 'Results' }).getAttribute('aria-busy')).not.toBe(
      'true'
    );
  });

  it('keeps the empty state while pending', () => {
    render(page({ pending: true, status: 'empty' }));
    expect(screen.getByText('None')).toBeTruthy();
  });
});
