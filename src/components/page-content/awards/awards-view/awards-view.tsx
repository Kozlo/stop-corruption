import NextLink from 'next/link';
import type { ReactNode } from 'react';
import { Alert, Button, EmptyState, Link, ListPage, ListToolbar, Stack } from '@nativefirst/ui';
import { AwardsFilters, AwardsForm, AwardsSort } from './components/awards-form';
import { AwardsPagination } from './components/awards-pagination';
import { AwardsSummary } from './components/awards-summary';
import { FreshnessNote } from './components/freshness-note';
import { AwardsTable } from './components/awards-table';
import { awardsQueryToParams } from '@/lib/awards-query';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';
import type { AwardsPage, AwardsQuery } from '@/types/award';
import { buildQueryString } from '@/utils/build-query-string';
import { pluralise } from '@/utils/pluralise';

/** The description under the heading, with the way to the page that says how to read the data. */
const describeWithLink = ({ text, href }: { text: Dictionary['awards']; href: string }) => (
  <>
    {text.description}{' '}
    <Link as={NextLink} href={href} underline="always">
      {text.howToRead}
    </Link>
  </>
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
  importedDay,
  today,
  panel,
}: {
  locale: Locale;
  text: Dictionary['awards'];
  externalLabel: string;
  query: AwardsQuery;
  result: AwardsPage;
  importedDay: string | null;
  today: string;
  /** What the page says about the one winner or buyer the address asks for, shown above the list. */
  panel: ReactNode;
}) => {
  const basePath = `/${locale}`;
  const params = awardsQueryToParams(query);
  // The fields are uncontrolled: a new key per query makes them show it again after Clear or Back.
  const formKey = JSON.stringify(params);
  return (
    <AwardsForm basePath={basePath}>
      <ListPage
        title={text.title}
        description={describeWithLink({ text, href: `${basePath}/about` })}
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
            <AwardsSort key={formKey} text={text.sort} query={query} />
          </ListToolbar>
        }
        // The panel is in both: a number that never won has a panel and no rows.
        empty={
          <Stack gap="md">
            {panel}
            <EmptyState
              title={text.empty.title}
              description={text.empty.description}
              action={
                <Button variant="secondary" href={basePath}>
                  {text.filters.clear}
                </Button>
              }
            />
          </Stack>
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
          {panel}
          <FreshnessNote day={importedDay} today={today} locale={locale} text={text.freshness} />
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
