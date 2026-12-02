import { Button, Select } from '@nativefirst/ui';
import { AWARD_SORTS, SORT_DIRECTIONS } from '@/constants/awards';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardsQuery } from '@/types/award';

const SORT_OPTIONS = AWARD_SORTS.flatMap((sort) =>
  SORT_DIRECTIONS.map((direction) => `${sort}-${direction}` as const)
);

/** The sort select, for phones (their table headers are out of sight), and its button. */
export const AwardsSort = ({
  text,
  query,
}: {
  text: Dictionary['awards']['sort'];
  query: AwardsQuery;
}) => (
  <>
    <Select
      label={text.label}
      name="order"
      size="sm"
      defaultValue={`${query.sort}-${query.direction}`}
      options={SORT_OPTIONS.map((value) => ({ value, label: text.options[value] }))}
    />
    <Button type="submit" size="sm" variant="secondary">
      {text.apply}
    </Button>
  </>
);
