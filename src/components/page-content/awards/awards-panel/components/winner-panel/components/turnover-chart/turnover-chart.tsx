import type { CSSProperties } from 'react';
import { Text } from '@nativefirst/ui';
import type { PanelReport } from '@/types/award';
import { formatCompactEuros } from '@/utils/format-date';

/** How tall a bar is, as a share of the tallest; a year with turnover keeps a sliver so it is seen. */
const barSize = ({ turnover, top }: { turnover: number | null; top: number }): string => {
  if (turnover === null || turnover <= 0 || top <= 0) return '0%';
  return `${Math.max(3, Math.round((turnover / top) * 100))}%`;
};

/**
 * The company's turnover by year as columns, oldest on the left, each with its figure above it
 * and the year under it. One series in the accent: no legend. The figures are also in the
 * annual reports' table under it, which is the chart's table view. A year with no figure shows
 * a dash and no column. Its look is in `globals.css` (`.sc-bars`).
 */
export const TurnoverChart = ({
  reports,
  locale,
  caption,
}: {
  /** Newest first, as the panel has them. */
  reports: PanelReport[];
  locale: string;
  caption: string;
}) => {
  const years = [...reports].reverse();
  const top = Math.max(0, ...years.map((report) => report.turnover ?? 0));
  return (
    <figure className="sc-bars">
      <figcaption>
        <Text as="span" size="sm" tone="secondary">
          {caption}
        </Text>
      </figcaption>
      <ol className="sc-bars__list">
        {years.map((report) => (
          <li
            key={report.periodEnd}
            className="sc-bars__item"
            style={
              { '--sc-bar-size': barSize({ turnover: report.turnover, top }) } as CSSProperties
            }
          >
            <span className="sc-bars__label">{report.periodEnd.slice(0, 4)}</span>
            <span className="sc-bars__value">
              {report.turnover === null
                ? '—'
                : formatCompactEuros({ amount: report.turnover, locale })}
            </span>
            <span className="sc-bars__bar" aria-hidden="true" />
          </li>
        ))}
      </ol>
    </figure>
  );
};
