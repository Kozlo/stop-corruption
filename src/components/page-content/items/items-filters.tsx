import { Button, FilterPanel, Grid, Select, TextField } from '@nativefirst/ui';
import { ITEM_CATEGORIES } from '@/constants/items';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { ItemsQuery } from '@/types/item';

/** The fields of the list's GET form: what is in the address is what they show. */
export const ItemsFilters = ({
  text,
  categories,
  query,
  clearHref,
}: {
  text: Dictionary['items']['filters'];
  categories: Dictionary['items']['categories'];
  query: ItemsQuery;
  clearHref: string;
}) => (
  <FilterPanel
    label={text.label}
    activeCount={
      [query.q, query.category, query.min, query.max].filter((v) => v !== '' && v !== undefined)
        .length
    }
    actions={
      <>
        <Button type="submit">{text.submit}</Button>
        <Button variant="secondary" href={clearHref}>
          {text.clear}
        </Button>
      </>
    }
  >
    <TextField label={text.search} name="q" type="search" defaultValue={query.q} />
    <Select
      label={text.category}
      name="category"
      placeholder={text.anyCategory}
      defaultValue={query.category}
      options={ITEM_CATEGORIES.map((value) => ({ value, label: categories[value] }))}
    />
    <Grid columns={2} gap="md">
      <TextField
        label={text.min}
        name="min"
        type="number"
        min="0"
        defaultValue={query.min?.toString() ?? ''}
      />
      <TextField
        label={text.max}
        name="max"
        type="number"
        min="0"
        defaultValue={query.max?.toString() ?? ''}
      />
    </Grid>
  </FilterPanel>
);
