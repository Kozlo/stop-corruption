import type { CSSProperties } from 'react';
import { Text } from '@nativefirst/ui';
import { formatCompactEuros } from '@/utils/format-date';

interface Bar {
  key: string;
  label: string;
  /** Share of the widest bar, 0 to 1. */
  size: number;
  value: string;
  tone: 'neutral' | 'accent';
  /** Into how many equal parts the bar is cut (the years of a long contract); 1 by default. */
  parts?: number;
}

/** Rows of a label, a bar and its figure. */
const rows = ({ bars }: { bars: Bar[] }) => (
  <div className="sc-rows" aria-hidden="true">
    {bars.map((bar) => (
      <div className="sc-rows__row" key={bar.key}>
        <span className="sc-rows__label">{bar.label}</span>
        <span
          className="sc-rows__track"
          style={{ '--sc-size': `${bar.size * 100}%` } as CSSProperties}
        >
          {Array.from({ length: bar.parts ?? 1 }, (_, index) => (
            <span
              key={index}
              className={`sc-rows__bar sc-rows__bar--${index === 0 ? bar.tone : 'neutral'}`}
            />
          ))}
        </span>
        <span className="sc-rows__value">{bar.value}</span>
      </div>
    ))}
  </div>
);

const caption = (label: string) => (
  <figcaption>
    <Text as="span" size="sm" tone="secondary">
      {label}
    </Text>
  </figcaption>
);

/**
 * A made-up comparison as bars on one scale: `price`, a contract twice the winner's turnover;
 * `term`, a three-year contract of which one year is set against the turnover. The caption says
 * it in words; the bars are hidden from assistive technology. Its look is in `globals.css`
 * (`.sc-rows`).
 */
export const TurnoverDiagram = ({
  kind,
  locale,
  text,
}: {
  kind: 'price' | 'term';
  locale: string;
  text: {
    label: string;
    turnover: string;
    contract: string;
    longLabel: string;
    whole: string;
    year: string;
  };
}) => {
  const euros = (amount: number) => formatCompactEuros({ amount, locale });
  if (kind === 'price') {
    return (
      <figure className="sc-figure">
        {rows({
          bars: [
            {
              key: 'turnover',
              label: text.turnover,
              size: 0.5,
              value: euros(1_000_000),
              tone: 'neutral',
            },
            {
              key: 'contract',
              label: text.contract,
              size: 1,
              value: euros(2_000_000),
              tone: 'accent',
            },
          ],
        })}
        {caption(text.label)}
      </figure>
    );
  }
  return (
    <figure className="sc-figure">
      {rows({
        bars: [
          {
            key: 'turnover',
            label: text.turnover,
            size: 1 / 3,
            value: euros(1_000_000),
            tone: 'neutral',
          },
          {
            key: 'whole',
            label: text.whole,
            size: 1,
            value: euros(3_600_000),
            tone: 'neutral',
            parts: 3,
          },
          { key: 'year', label: text.year, size: 1 / 3, value: euros(1_200_000), tone: 'accent' },
        ],
      })}
      {caption(text.longLabel)}
    </figure>
  );
};
