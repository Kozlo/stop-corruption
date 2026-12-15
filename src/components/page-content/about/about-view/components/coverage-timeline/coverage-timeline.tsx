import { Stack, Text } from '@nativefirst/ui';

/**
 * How complete the list is over time, as one bar: from 25 October 2023 to the end of 2025 hatched
 * (two kinds of procurement are missing), 2026 solid (complete). The parts are about as long as
 * the time they cover. A key under the bar says what each part means in words, so the hatching
 * carries nothing alone. Its look is in `globals.css` (`.sc-coverage`).
 */
export const CoverageTimeline = ({
  text,
}: {
  text: {
    label: string;
    start: string;
    partial: string;
    complete: string;
    partialKey: string;
    completeKey: string;
  };
}) => (
  <figure className="sc-figure">
    <figcaption>
      <Text as="span" size="sm" tone="secondary">
        {text.label}
      </Text>
    </figcaption>
    <div className="sc-coverage" aria-hidden="true">
      <span className="sc-coverage__part sc-coverage__part--partial">{text.partial}</span>
      <span className="sc-coverage__part sc-coverage__part--complete">{text.complete}</span>
    </div>
    <div className="sc-coverage__ticks" aria-hidden="true">
      <span>{text.start}</span>
      <span>2026</span>
    </div>
    <Stack gap="xs" as="ul">
      <Stack as="li" direction="row" gap="sm" align="start">
        <span className="sc-key sc-key--partial" aria-hidden="true" />
        <Text as="span" size="sm">
          {text.partialKey}
        </Text>
      </Stack>
      <Stack as="li" direction="row" gap="sm" align="start">
        <span className="sc-key sc-key--complete" aria-hidden="true" />
        <Text as="span" size="sm">
          {text.completeKey}
        </Text>
      </Stack>
    </Stack>
  </figure>
);
