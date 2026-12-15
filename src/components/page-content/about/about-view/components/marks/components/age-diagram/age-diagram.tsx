import type { CSSProperties } from 'react';
import { Stack, Text } from '@nativefirst/ui';
import { formatMessage } from '@/utils/format-message';

/** The years drawn on the scale, out of four; the first two are the marked ones. */
const YEARS = [1, 2, 3, 4];

const at = (share: number) => ({ '--sc-at': `${share * 100}%` }) as CSSProperties;

/**
 * A company's first four years as a track from its registration: the first two shaded as the
 * marked span (named in the key under it), and a pin where the contract was decided (here 1 year
 * 4 months in, inside it). The caption says the same in words, so the drawing is hidden from
 * assistive technology.
 * Its look is in `globals.css` (`.sc-age`).
 */
export const AgeDiagram = ({
  text,
}: {
  text: { label: string; registered: string; decision: string; zone: string; years: string };
}) => (
  <figure className="sc-figure">
    <div className="sc-age" aria-hidden="true">
      <div className="sc-age__track">
        <span className="sc-age__zone" />
        <span className="sc-age__pin" style={at(16 / 48)}>
          <span className="sc-age__pin-label">{text.decision}</span>
        </span>
      </div>
      <ol className="sc-age__scale">
        <li style={at(0)}>{text.registered}</li>
        {YEARS.map((count) => (
          <li key={count} style={at(count / YEARS.length)}>
            {formatMessage({ template: text.years, values: { count } })}
          </li>
        ))}
      </ol>
      <Stack direction="row" gap="sm" align="center">
        <span className="sc-key sc-key--zone" />
        <Text as="span" size="sm">
          {text.zone}
        </Text>
      </Stack>
    </div>
    <figcaption>
      <Text as="span" size="sm" tone="secondary">
        {text.label}
      </Text>
    </figcaption>
  </figure>
);
