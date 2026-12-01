'use client';

import { Button, StatusPage } from '@nativefirst/ui';
import { useMessages } from '@/hooks/messages.hook';

/** A client component because `not-found.tsx` gets no props: the locale and the text come from the layout's provider. */
export const NotFoundContent = () => {
  const { locale, status } = useMessages();
  return (
    <StatusPage
      title={status.notFoundTitle}
      description={status.notFoundDescription}
      actions={
        <>
          <Button href={`/${locale}`}>{status.goHome}</Button>
          <Button variant="secondary" href={`/${locale}/items`}>
            {status.browseItems}
          </Button>
        </>
      }
    />
  );
};
