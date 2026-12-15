import NextLink from 'next/link';
import type { ReactNode } from 'react';
import { Breadcrumbs, Button, EmptyState, ListToolbar, Stack } from '@nativefirst/ui';
import { AwardsFilters, AwardsForm, AwardsListPage, AwardsSort } from './components/awards-form';
import { AwardsPagination } from './components/awards-pagination';
import { AwardsSummary } from './components/awards-summary';
import { IntroFacts } from './components/intro-facts';
import { AwardsTable } from './components/awards-table';
import { awardsQueryToParams } from '@/lib/awards-query';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';
import type { AwardsPage, AwardsQuery } from '@/types/award';
import { buildQueryString } from '@/utils/build-query-string';
import type { EntityHeading } from '@/utils/entity-heading';
import { pluralise } from '@/utils/pluralise';

/** The way back from one company's or buyer's contracts to all of them. */
const entityBreadcrumbs = ({
  text,
  basePath,
  title,
}: {
  text: Dictionary['awards'];
  basePath: string;
  title: string;
}) => (
  <Breadcrumbs
    label={text.entity.breadcrumbs}
    linkAs={NextLink}
    items={[{ label: text.entity.all, href: basePath }, { label: title }]}
  />
);

const emptyState = ({ text, basePath }: { text: Dictionary['awards']; basePath: string }) => (
  <EmptyState
    title={text.empty.title}
    description={text.empty.description}
    action={
      <Button variant="secondary" href={basePath}>
        {text.filters.clear}
      </Button>
    }
  />
);

/** The columns a company's or a buyer's page leaves out: the name its title already gives. */
const hiddenColumns = ({ query }: { query: AwardsQuery }): Array<'winner' | 'authority'> => [
  ...(query.winnerId === undefined ? [] : ['winner' as const]),
  ...(query.authorityId === undefined ? [] : ['authority' as const]),
];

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
  entity,
  panel,
}: {
  locale: Locale;
  text: Dictionary['awards'];
  externalLabel: string;
  query: AwardsQuery;
  result: AwardsPage;
  importedDay: string | null;
  today: string;
  /** The page's title and description when the address asks for one winner or buyer (or both). */
  entity: EntityHeading | null;
  /** What the page says about that winner or buyer: under the title, above the filters. */
  panel: ReactNode;
}) => {
  const basePath = `/${locale}`;
  const params = awardsQueryToParams(query);
  // The fields are uncontrolled: a new key per query makes them show it again after Clear or Back.
  const formKey = JSON.stringify(params);
  const facts = (
    <IntroFacts
      day={importedDay}
      today={today}
      locale={locale}
      text={text}
      aboutHref={`${basePath}/about`}
    />
  );
  return (
    <AwardsForm basePath={basePath}>
      <AwardsListPage
        title={entity?.title ?? text.title}
        description={entity?.description ?? text.description}
        breadcrumbs={entity && entityBreadcrumbs({ text, basePath, title: entity.title })}
        banner={
          <Stack gap="lg">
            {entity && panel}
            {facts}
          </Stack>
        }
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
        empty={emptyState({ text, basePath })}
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
        <AwardsTable
          text={text.table}
          buyerKinds={text.buyerKinds}
          externalLabel={externalLabel}
          locale={locale}
          rows={result.rows}
          sort={query.sort}
          direction={query.direction}
          hidden={hiddenColumns({ query })}
          getSortHref={({ sort, direction }) =>
            `${basePath}${buildQueryString({ params: awardsQueryToParams({ ...query, sort, direction, page: 1 }) })}`
          }
        />
      </AwardsListPage>
    </AwardsForm>
  );
};
