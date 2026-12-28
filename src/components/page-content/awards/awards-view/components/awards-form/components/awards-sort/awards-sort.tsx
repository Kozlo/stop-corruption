'use client';

import { Button, Select } from '@nativefirst/ui';
import { useAwardsSort } from './awards-sort.hook';
import { AWARD_SORTS, SORT_DIRECTIONS } from '@/constants/awards';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardsQuery } from '@/types/award';

// `share` has one way only ("largest first"): its smallest first would be a list of nothing in particular.
const SORT_OPTIONS = [
  ...AWARD_SORTS.filter((sort) => sort !== 'share').flatMap((sort) =>
    SORT_DIRECTIONS.map((direction) => `${sort}-${direction}` as const)
  ),
  'share-desc' as const,
];

/**
 * The sort select, for phones (their table headers are out of sight). Choosing an order sends
 * the form; the button is there where no script runs, and while the field holds an order that has
 * not been sent (one typed on the closed field).
 */
export const AwardsSort = ({
  text,
  query,
}: {
  text: Dictionary['awards']['sort'];
  query: AwardsQuery;
}) => {
  const current = `${query.sort}-${query.direction}`;
  const { name, needsButton, onChange } = useAwardsSort({ current });
  return (
    <>
      <Select
        label={text.label}
        name={name}
        size="sm"
        defaultValue={current}
        options={SORT_OPTIONS.map((value) => ({ value, label: text.options[value] }))}
        onChange={onChange}
      />
      {needsButton && (
        <Button type="submit" size="sm" variant="secondary">
          {text.apply}
        </Button>
      )}
    </>
  );
};
