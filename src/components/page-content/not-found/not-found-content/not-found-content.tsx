'use client';

import { Button, StatusPage } from '@nativefirst/ui';
import { useMessages } from '@/hooks/messages.hook';
import { listPath } from '@/utils/list-href';

/** A client component because `not-found.tsx` gets no props: the locale and the text come from the layout's provider. */
export const NotFoundContent = () => {
  const { locale, status } = useMessages();
  return (
    <StatusPage
      title={status.notFoundTitle}
      description={status.notFoundDescription}
      actions={<Button href={listPath({ locale })}>{status.goHome}</Button>}
    />
  );
};
