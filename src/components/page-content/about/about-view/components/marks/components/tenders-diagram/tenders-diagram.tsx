import type { ReactNode } from 'react';
import { Stack, Text } from '@nativefirst/ui';

/** One tender as a small document shape: a sheet with a folded corner. */
const tender = ({ index, marked }: { index: number; marked: boolean }) => (
  <svg key={index} width="22" height="28" viewBox="0 0 22 28" className="sc-tender">
    <path
      d="M2 2h12l6 6v18H2Z"
      fill={marked ? 'var(--ds-color-feedback-warning-bg)' : 'var(--ds-color-bg-subtle)'}
      stroke={marked ? 'var(--ds-color-feedback-warning-icon)' : 'var(--ds-color-border-strong)'}
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <path
      d="M14 2v6h6M6 14h10M6 18h10M6 22h6"
      fill="none"
      stroke={marked ? 'var(--ds-color-feedback-warning-icon)' : 'var(--ds-color-border-strong)'}
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const row = ({ count, label, marked }: { count: number; label: ReactNode; marked: boolean }) => (
  <Stack direction="row" gap="md" align="center">
    <Stack direction="row" gap="xs" align="center" as="span">
      {Array.from({ length: count }, (_, index) => tender({ index, marked }))}
    </Stack>
    <Text as="span" size="sm">
      {label}
    </Text>
  </Stack>
);

/**
 * Two made-up competitions side by side: one with a single tender (in the colour of the mark)
 * and one with four. The rows say in words which is marked; the shapes are decorative.
 */
export const TendersDiagram = ({
  text,
}: {
  text: { label: string; one: string; several: string };
}) => (
  <figure className="sc-figure">
    <Stack gap="sm" aria-hidden="true">
      {row({ count: 1, label: text.one, marked: true })}
      {row({ count: 4, label: text.several, marked: false })}
    </Stack>
    <figcaption>
      <Text as="span" size="sm" tone="secondary">
        {text.label}
      </Text>
    </figcaption>
  </figure>
);
