import { buildQueryString } from '@/utils/build-query-string';

/** The list of one language with only these parameters set, as a link from a row. */
export const listHref = ({
  locale,
  params,
}: {
  locale: string;
  params: Record<string, string>;
}): string => `/${locale}${buildQueryString({ params })}`;
