'use client';

import { useAwardsSummary } from './awards-summary.hook';

/**
 * The count in the toolbar's live region; while a new query is pending it says
 * so instead. After the form is sent it takes a focus that the new page has
 * dropped, so a keyboard or screen-reader user lands on "N contracts".
 */
export const AwardsSummary = ({ count, loading }: { count: string; loading: string }) => {
  const { ref, pending } = useAwardsSummary();
  return (
    <span ref={ref} tabIndex={-1}>
      {pending ? loading : count}
    </span>
  );
};
