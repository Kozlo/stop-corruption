import { Button, EmptyState, ListPage, ListToolbar, Select } from '@nativefirst/ui';
import { ItemsForm } from '@/components/items-form';
import { ItemsPagination } from '@/components/items-pagination';
import { ItemsSummary } from '@/components/items-summary';
import { ItemsFilters } from '@/components/page-content/items/items-filters';
import { ItemsTable } from '@/components/page-content/items/items-table';
import { ITEM_SORTS } from '@/constants/items';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { itemsQueryToParams } from '@/lib/items-query';
import type { Locale } from '@/lib/i18n/locales';
import type { ItemsPage, ItemsQuery } from '@/types/item';
import { pluralise } from '@/utils/pluralise';

/**
 * The list page's body. The form is a plain GET form to the page itself, so
 * filters, sort and page are in the address. The page does not promise a
 * working list without JavaScript: its `loading.tsx` skeleton is streamed.
 */
export const ItemsView = ({
  locale,
  text,
  query,
  result,
}: {
  locale: Locale;
  text: Dictionary['items'];
  query: ItemsQuery;
  result: ItemsPage;
}) => {
  const basePath = `/${locale}/items`;
  return (
    <ItemsForm basePath={basePath}>
      <ListPage
        title={text.title}
        description={text.description}
        resultsLabel={text.resultsLabel}
        status={result.total === 0 ? 'empty' : 'ready'}
        filters={
          <ItemsFilters
            text={text.filters}
            categories={text.categories}
            query={query}
            clearHref={basePath}
          />
        }
        toolbar={
          <ListToolbar
            summary={
              <ItemsSummary
                count={pluralise({ forms: text.summary, count: result.total, locale })}
                loading={text.loading}
              />
            }
          >
            <Select
              label={text.sort.label}
              name="sort"
              size="sm"
              defaultValue={query.sort}
              options={ITEM_SORTS.map((value) => ({ value, label: text.sort.options[value] }))}
            />
            <Button type="submit" size="sm" variant="secondary">
              {text.sort.apply}
            </Button>
          </ListToolbar>
        }
        empty={
          <EmptyState
            title={text.empty.title}
            description={text.empty.description}
            action={
              <Button variant="secondary" href={basePath}>
                {text.filters.clear}
              </Button>
            }
          />
        }
        pagination={
          result.pageCount > 1 && (
            <ItemsPagination
              text={text.pagination}
              basePath={basePath}
              params={itemsQueryToParams(query)}
              page={result.page}
              pageCount={result.pageCount}
            />
          )
        }
      >
        <ItemsTable
          text={text.table}
          categories={text.categories}
          locale={locale}
          items={result.items}
        />
      </ListPage>
    </ItemsForm>
  );
};
