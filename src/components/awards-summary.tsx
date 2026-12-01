'use client';

import { useAwardsFormPending } from '@/hooks/awards-form.hook';

/** The count in the toolbar's live region; while a new query is pending it says so instead. */
export const AwardsSummary = ({ count, loading }: { count: string; loading: string }) =>
  useAwardsFormPending() ? loading : count;
