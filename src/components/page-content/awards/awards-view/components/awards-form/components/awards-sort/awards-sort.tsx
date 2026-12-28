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
 * the form; the button is there until the page has hydrated, and stays where no script runs.
 */
export const AwardsSort = ({
  text,
  query,
}: {
  text: Dictionary['awards']['sort'];
  query: AwardsQuery;
}) => {
  const { scripted, onChange, onBlur } = useAwardsSort();
  return (
    <>
      <Select
        label={text.label}
        name="order"
        size="sm"
        defaultValue={`${query.sort}-${query.direction}`}
        options={SORT_OPTIONS.map((value) => ({ value, label: text.options[value] }))}
        onChange={onChange}
        onBlur={onBlur}
      />
      {!scripted && (
        <Button type="submit" size="sm" variant="secondary">
          {text.apply}
        </Button>
      )}
    </>
  );
};
