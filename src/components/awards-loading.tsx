'use client';

import { PageSkeleton, useUi } from '@nativefirst/ui';

/** What shows while the list loads: the list page's own shape, so the title does not move. */
export const AwardsLoading = () => {
  const { labels } = useUi();
  return <PageSkeleton label={labels.loading} variant="list" />;
};
