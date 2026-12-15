import type { CSSProperties } from 'react';
import { Stack, Text } from '@nativefirst/ui';

/**
 * The buyer's counted competitions as one bar: the part with one tender (in the colour of the
 * "one tender" mark in the list) and the part with more. Both parts are named, with their
 * counts, in the key under the bar, so the colour carries nothing alone. Its look is in
 * `globals.css` (`.sc-share`).
 */
export const TenderShareBar = ({
  single,
  stated,
  singleLabel,
  restLabel,
}: {
  single: number;
  stated: number;
  /** "One tender: 12". */
  singleLabel: string;
  /** "Two or more: 20". */
  restLabel: string;
}) => {
  const share = stated === 0 ? 0 : single / stated;
  return (
    <Stack gap="sm">
      <span
        className="sc-share"
        aria-hidden="true"
        style={{ '--sc-share': `${(share * 100).toFixed(1)}%` } as CSSProperties}
      >
        <span className="sc-share__single" />
        <span className="sc-share__rest" />
      </span>
      <Stack direction="row" gap="lg" wrap>
        <Stack direction="row" gap="xs" align="center" as="span">
          <span className="sc-key sc-key--single" aria-hidden="true" />
          <Text as="span" size="sm">
            {singleLabel}
          </Text>
        </Stack>
        <Stack direction="row" gap="xs" align="center" as="span">
          <span className="sc-key sc-key--rest" aria-hidden="true" />
          <Text as="span" size="sm">
            {restLabel}
          </Text>
        </Stack>
      </Stack>
    </Stack>
  );
};
