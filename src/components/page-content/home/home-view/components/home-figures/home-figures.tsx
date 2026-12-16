import { Skeleton, StatList } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { HomeFigureValues } from '@/types/home';
import { formatCount, formatDate } from '@/utils/format-date';

/**
 * The row of figures under the home page's hero: how many contracts the list holds, how many of
 * them are competitions with one tender and small purchases at the limit (the counts of those
 * views), and the day the data reaches. With `values` null, while they load, each figure is a
 * placeholder of the same height, so nothing moves when they arrive.
 */
export const HomeFigures = ({
  text,
  locale,
  values,
}: {
  text: Dictionary['home']['figures'];
  locale: string;
  values: HomeFigureValues | null;
}) => {
  const shown = (value: string) => (values === null ? <Skeleton width="5ch" /> : value);
  return (
    <StatList
      variant="divided"
      align="center"
      items={[
        {
          key: 'contracts',
          label: text.contracts,
          value: shown(values ? formatCount({ count: values.contracts, locale }) : ''),
          description: text.contractsNote,
        },
        {
          key: 'single',
          label: text.single,
          value: shown(values ? formatCount({ count: values.single, locale }) : ''),
          description: text.singleNote,
        },
        {
          key: 'limit',
          label: text.limit,
          value: shown(values ? formatCount({ count: values.limit, locale }) : ''),
          description: text.limitNote,
        },
        {
          key: 'updated',
          label: text.updated,
          value: shown(values ? formatDate({ day: values.importedDay, locale }) : ''),
          description: text.updatedNote,
        },
      ]}
    />
  );
};
