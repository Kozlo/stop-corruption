'use client';

import { ListPage, type ListPageProps } from '@nativefirst/ui';
import { useAwardsListPage } from './awards-list-page.hook';

/**
 * The design system's list page, told when a new query is on its way: the last results stay in
 * place under a moving line (`refreshing`) until the new ones replace them, so nothing on the page
 * moves. A client component only to read the form's `pending`; its content is rendered on the server.
 */
export const AwardsListPage = (props: ListPageProps) => {
  const status = useAwardsListPage({ status: props.status });
  return <ListPage {...props} status={status} />;
};
