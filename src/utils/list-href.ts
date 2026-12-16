import { LIST_PATH } from '@/constants/app';
import { buildQueryString } from '@/utils/build-query-string';

/** The list's path in one language: `/lv/contracts`. */
export const listPath = ({ locale }: { locale: string }): string => `/${locale}${LIST_PATH}`;

/** The list of one language with only these parameters set, as a link from a row. */
export const listHref = ({
  locale,
  params,
}: {
  locale: string;
  params: Record<string, string>;
}): string => `${listPath({ locale })}${buildQueryString({ params })}`;
