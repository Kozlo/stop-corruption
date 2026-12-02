'use client';

import { ErrorContent } from '@/components/page-content/error/error-content';

export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  return <ErrorContent error={error} retry={retry} />;
}
