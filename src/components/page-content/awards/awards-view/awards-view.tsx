import NextLink from 'next/link';
import type { ReactNode } from 'react';
import {
  Alert,
  Breadcrumbs,
  Button,
  EmptyState,
  Link,
  ListToolbar,
  Stack,
  Text,
} from '@nativefirst/ui';
import { AwardsFilters, AwardsForm, AwardsListPage, AwardsSort } from './components/awards-form';
import { AwardsPagination } from './components/awards-pagination';
import { AwardsSummary } from './components/awards-summary';
import { IntroFacts } from './components/intro-facts';
import { AwardsTable } from './components/awards-table';
import { AWARD_VIEW_IDS } from '@/constants/award-views';
import { AWARDS_EXPORT_MAX, AWARDS_FEED_SIZE } from '@/constants/awards';
import { awardsQueryToParams, exportHref, viewHref } from '@/lib/awards-query';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { Locale } from '@/lib/i18n/locales';
import type { AwardsPage, AwardsQuery } from '@/types/award';
import type { CpvNames } from '@/types/cpv';
import { isFiltered, viewOf } from '@/utils/award-view';
import { buildQueryString } from '@/utils/build-query-string';
import { cpvGroupOptions } from '@/utils/cpv-name';
import { formatMessage } from '@/utils/format-message';
import type { EntityHeading } from '@/utils/entity-heading';
import { pluralise } from '@/utils/pluralise';
import { listPath } from '@/utils/list-href';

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

/** Nothing found: Clear, or the way to all contracts where Clear would lead to this same page. */
const emptyState = ({
  text,
  query,
  basePath,
  clearHref,
}: {
  text: Dictionary['awards'];
  query: AwardsQuery;
  basePath: string;
  clearHref: string;
}) => {
  const filtered = isFiltered({ query });
  return (
    <EmptyState
      title={text.empty.title}
      description={filtered ? text.empty.description : undefined}
      action={
        <Button variant="secondary" href={filtered ? clearHref : basePath}>
          {filtered ? text.filters.clear : text.entity.all}
        </Button>
      }
    />
  );
};

/**
 * Above the list: when its filters are exactly one ready-made view's, why that
 * view can matter and why a contract in it may be in order, with the way to the
 * page of all views; otherwise one line of links to the views (on a phone it
 * scrolls sideways: `sc-scroll-row` in globals.css).
 */
const viewNote = ({
  query,
  views,
  basePath,
  locale,
}: {
  query: AwardsQuery;
  views: Dictionary['views'];
  basePath: string;
  locale: string;
}) => {
  // One company's or buyer's page stands by itself: a view would lead away to every contract.
  if (query.winnerId !== undefined || query.authorityId !== undefined) return null;
  const id = viewOf({ query });
  const viewsHref = `/${locale}/flags`;
  if (id === null) {
    return (
      <Stack
        direction="row"
        gap="sm"
        align="center"
        as="nav"
        aria-label={views.title}
        className="sc-scroll-row"
      >
        <Text as="span" size="sm" tone="secondary">
          {views.quick}
        </Text>
        {AWARD_VIEW_IDS.map((view) => (
          <Button key={view} variant="secondary" size="sm" href={viewHref({ basePath, id: view })}>
            {views.items[view].short}
          </Button>
        ))}
      </Stack>
    );
  }
  const item = views.items[id];
  return (
    <Alert tone="info" role="note" title={item.title}>
      <Stack gap="xs">
        <Text>{item.why}</Text>
        <Text tone="secondary">{item.innocent}</Text>
        <Stack direction="row" gap="lg" wrap>
          <Link as={NextLink} href={`${viewsHref}#${id}`} underline="always">
            {views.aboutLink}
          </Link>
          <Link as={NextLink} href={viewsHref} underline="always">
            {views.allViews}
          </Link>
        </Stack>
      </Stack>
    </Alert>
  );
};

/**
 * Under the results: the same rows as a CSV file and as a feed, both from the
 * address's filters. Plain links: the download is a file, the feed is for a reader.
 */
const exportLinks = ({
  query,
  locale,
  text,
}: {
  query: AwardsQuery;
  locale: Locale;
  text: Dictionary['download'];
}) => (
  <Stack direction="row" gap="md" align="center" wrap as="nav" aria-label={text.label}>
    <Text as="span" size="sm" tone="secondary">
      {text.label}
    </Text>
    <Link href={exportHref({ kind: 'csv', query, locale })} download underline="always">
      {text.csv}
    </Link>
    <Text as="span" size="sm" tone="secondary">
      {formatMessage({ template: text.csvNote, values: { max: AWARDS_EXPORT_MAX } })}
    </Text>
    <Link
      href={exportHref({ kind: 'feed', query, locale })}
      type="application/atom+xml"
      underline="always"
    >
      {text.feed}
    </Link>
    <Text as="span" size="sm" tone="secondary">
      {formatMessage({ template: text.feedNote, values: { size: AWARDS_FEED_SIZE } })}
    </Text>
  </Stack>
);

/** Under the results: the page links when there is more than one page, then the export links. */
const listEnd = ({
  text,
  download,
  basePath,
  params,
  query,
  locale,
  result,
}: {
  text: Dictionary['awards'];
  download: Dictionary['download'];
  basePath: string;
  params: Record<string, string | undefined>;
  query: AwardsQuery;
  locale: Locale;
  result: AwardsPage;
}) => (
  <Stack gap="lg">
    {result.pageCount > 1 && (
      <AwardsPagination
        text={text.pagination}
        basePath={basePath}
        params={params}
        page={result.page}
        pageCount={result.pageCount}
      />
    )}
    {exportLinks({ query, locale, text: download })}
  </Stack>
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
  views,
  download,
  externalLabel,
  cpvNames,
  query,
  result,
  importedDay,
  today,
  entity,
  panel,
}: {
  locale: Locale;
  text: Dictionary['awards'];
  /** The names and explanations of the ready-made views. */
  views: Dictionary['views'];
  /** The links to the CSV download and the feed under the results. */
  download: Dictionary['download'];
  externalLabel: string;
  /** What each CPV code is called; large, so it stays in server components. */
  cpvNames: CpvNames;
  query: AwardsQuery;
  result: AwardsPage;
  importedDay: string | null;
  today: string;
  /** The page's title and description when the address asks for one winner or buyer (or both). */
  entity: EntityHeading | null;
  /** What the page says about that winner or buyer: under the title, right above its contracts. */
  panel: ReactNode;
}) => {
  const basePath = listPath({ locale });
  const params = awardsQueryToParams(query);
  // Clear drops the filters, not whose contracts these are: "All contracts" above the title does that.
  const { winnerId, authorityId } = query;
  const clearHref = `${basePath}${buildQueryString({ params: { winnerId, authorityId } })}`;
  // The fields are uncontrolled: a new key per query makes them show it again after Clear or Back.
  const formKey = JSON.stringify(params);
  return (
    <AwardsForm basePath={basePath}>
      <AwardsListPage
        title={entity?.title ?? text.title}
        description={entity?.description ?? text.description}
        breadcrumbs={entity && entityBreadcrumbs({ text, basePath, title: entity.title })}
        banner={
          <Stack gap="lg">
            <IntroFacts
              day={importedDay}
              today={today}
              locale={locale}
              text={text}
              aboutHref={`/${locale}/about`}
            />
            {viewNote({ query, views, basePath, locale })}
            {entity && panel}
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
            cpvGroups={cpvGroupOptions({ names: cpvNames, locale })}
            query={query}
            clearHref={clearHref}
            folded={entity !== null}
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
        empty={emptyState({ text, query, basePath, clearHref })}
        pagination={listEnd({ text, download, basePath, params, query, locale, result })}
      >
        <AwardsTable
          text={text.table}
          buyerKinds={text.buyerKinds}
          cpvNames={cpvNames}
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
