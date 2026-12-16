import { Button } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { pluralise } from '@/utils/pluralise';

/** The way from a view's card to the list: "Show 143 contracts", or with no number while the count loads (`count` null). */
export const ViewButton = ({
  count,
  href,
  locale,
  text,
}: {
  count: number | null;
  href: string;
  locale: string;
  text: Pick<Dictionary['views'], 'open' | 'openUncounted'>;
}) => (
  <Button variant="secondary" href={href}>
    {count === null ? text.openUncounted : pluralise({ forms: text.open, count, locale })}
  </Button>
);
