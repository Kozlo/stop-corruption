import { Alert, Button, EmptyState, ListPage, ListToolbar, Select, Stack } from '@nativefirst/ui';
import { AwardsForm } from '@/components/awards-form';
import { AwardsPagination } from '@/components/awards-pagination';
import { AwardsSummary } from '@/components/awards-summary';
import { AwardsFilters } from '@/components/page-content/awards/awards-filters';
import { AwardsTable } from '@/components/page-content/awards/awards-table';
import { AWARD_SORTS, SORT_DIRECTIONS } from '@/constants/awards';
import { awardsQueryToParams } from '@/lib/awards-query';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';
import type { AwardsPage, AwardsQuery } from '@/types/award';
import { buildQueryString } from '@/utils/build-query-string';
import { pluralise } from '@/utils/pluralise';

const SORT_OPTIONS = AWARD_SORTS.flatMap((sort) =>
  SORT_DIRECTIONS.map((direction) => `${sort}-${direction}` as const)
);

/**
 * The list page's body. The form is a plain GET form to the page itself, so
 * filters, sort and page are in the address. The sort links in the table
 * header and the page links build their addresses from the same query, so
 * they keep the filters.
 */
export const AwardsView = ({
  locale,
  text,
  externalLabel,
  query,
  result,
}: {
  locale: Locale;
  text: Dictionary['awards'];
  externalLabel: string;
  query: AwardsQuery;
  result: AwardsPage;
}) => {
  const basePath = `/${locale}`;
  const params = awardsQueryToParams(query);
  // The fields are uncontrolled: a new key per query makes them show it again after Clear or Back.
  const formKey = JSON.stringify(params);
  return (
    <AwardsForm basePath={basePath}>
      <ListPage
        title={text.title}
        description={text.description}
        resultsLabel={text.resultsLabel}
        status={result.total === 0 ? 'empty' : 'ready'}
        filtersPlacement="top"
        filters={
          <AwardsFilters
            key={formKey}
            text={text.filters}
            buyerKinds={text.buyerKinds}
            query={query}
            clearHref={basePath}
          />
        }
        toolbar={
          <ListToolbar
            summary={
              <AwardsSummary
                count={pluralise({ forms: text.summary, count: result.total, locale })}
                loading={text.loading}
              />
            }
          >
            <Select
              key={formKey}
              label={text.sort.label}
              name="order"
              size="sm"
              defaultValue={`${query.sort}-${query.direction}`}
              options={SORT_OPTIONS.map((value) => ({ value, label: text.sort.options[value] }))}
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
            <AwardsPagination
              text={text.pagination}
              basePath={basePath}
              params={params}
              page={result.page}
              pageCount={result.pageCount}
            />
          )
        }
      >
        <Stack gap="md">
          <Alert tone="info" role="note">
            {text.note}
          </Alert>
          <AwardsTable
            text={text.table}
            buyerKinds={text.buyerKinds}
            externalLabel={externalLabel}
            locale={locale}
            rows={result.rows}
            sort={query.sort}
            direction={query.direction}
            getSortHref={({ sort, direction }) =>
              `${basePath}${buildQueryString({ params: awardsQueryToParams({ ...query, sort, direction, page: 1 }) })}`
            }
          />
        </Stack>
      </ListPage>
    </AwardsForm>
  );
};
