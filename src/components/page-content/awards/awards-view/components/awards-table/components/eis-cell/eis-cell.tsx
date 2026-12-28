import { Link, Text, VisuallyHidden } from '@nativefirst/ui';
import type { Dictionary } from '@/lib/i18n/dictionary';
import type { AwardRow } from '@/types/award';
import { formatMessage } from '@/utils/format-message';

/** The link to the tender in the state's procurement system, named for its buyer so that the links in a column are told apart. */
export const EisCell = ({
  row,
  text,
  externalLabel,
}: {
  row: AwardRow;
  text: Dictionary['awards']['table'];
  externalLabel: string;
}) =>
  row.eisUrl ? (
    <Text as="span" className="sc-eis">
      <Link href={row.eisUrl} underline="always" external externalLabel={externalLabel}>
        <Text as="span" aria-hidden="true">
          {text.eis}
        </Text>
        <VisuallyHidden>
          {formatMessage({
            template: text.eisFor,
            values: { authority: row.authorityName ?? text.person },
          })}
        </VisuallyHidden>
      </Link>
    </Text>
  ) : (
    '—'
  );
