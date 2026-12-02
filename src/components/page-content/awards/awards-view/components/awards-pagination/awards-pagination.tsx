'use client';

import { Pagination } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { buildQueryString } from '@/utils/build-query-string';
import { formatMessage } from '@/utils/format-message';

/**
 * Page links that keep the filters. A client component because `getHref` and
 * `getItemLabel` are functions, which a server component cannot hand down.
 */
export const AwardsPagination = ({
  text,
  basePath,
  params,
  page,
  pageCount,
}: {
  text: Dictionary['awards']['pagination'];
  basePath: string;
  /** The filters, as URL parameters. */
  params: Record<string, string | undefined>;
  page: number;
  pageCount: number;
}) => (
  <Pagination
    label={text.label}
    page={page}
    pageCount={pageCount}
    getHref={(target) =>
      `${basePath}${buildQueryString({ params: { ...params, page: target > 1 ? String(target) : undefined } })}`
    }
    getItemLabel={({ type, page: target, selected }) => {
      if (type === 'previous') return text.previous;
      if (type === 'next') return text.next;
      const template = selected ? text.current : text.page;
      return formatMessage({ template, values: { page: target ?? 0 } });
    }}
  />
);
