'use client';

import { PageSkeleton, useUi } from '@nativefirst/ui';

/**
 * What shows while the list loads: the list page's own shape, a table of rows with the
 * table's columns as the list is, so the title does not move and the page keeps its shape
 * when the rows arrive (each row a card on a phone, as there).
 */
export const AwardsLoading = () => {
  const { labels } = useUi();
  return (
    <PageSkeleton
      label={labels.loading}
      variant="list"
      description
      results="table"
      // The table's six: winner, buyer, price, bidders, worth a look, decision.
      columns={6}
      blocks={8}
    />
  );
};
