'use client';

import { useEffect } from 'react';
import { Button, StatusPage } from '@nativefirst/ui';
import { useMessages } from '@/hooks/messages.hook';

export const ErrorContent = ({ error, retry }: { error: unknown; retry: () => void }) => {
  const { status } = useMessages();
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <StatusPage
      title={status.errorTitle}
      description={status.errorDescription}
      actions={<Button onClick={retry}>{status.retry}</Button>}
    />
  );
};
