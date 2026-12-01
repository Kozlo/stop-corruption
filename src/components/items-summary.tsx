'use client';

import { useItemsFormPending } from '@/hooks/items-form.hook';

/** The count in the toolbar's live region; while a new query is pending it says so instead. */
export const ItemsSummary = ({ count, loading }: { count: string; loading: string }) =>
  useItemsFormPending() ? loading : count;
