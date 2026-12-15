import { useContext } from 'react';
import type { ListPageProps } from '@nativefirst/ui';
import { AwardsFormContext } from '@/lib/awards-form-context';

type Status = NonNullable<ListPageProps['status']>;

/** The list's status while the form's query is pending: results that are shown stay, dimmed. */
export const useAwardsListPage = ({ status = 'ready' }: { status?: Status }): Status => {
  const { pending } = useContext(AwardsFormContext);
  return pending && status === 'ready' ? 'refreshing' : status;
};
