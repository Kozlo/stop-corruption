'use client';

import { useMemo, type ReactNode } from 'react';
import { Form } from '@nativefirst/ui';
import { useAwardsForm } from '@/hooks/awards-form.hook';
import { AwardsFormContext } from '@/lib/awards-form-context';

/**
 * The list's GET form. It is a client component to send the form without a
 * page load; the list page inside it stays a server component, passed as children.
 */
export const AwardsForm = ({ basePath, children }: { basePath: string; children: ReactNode }) => {
  const { pending, submitted, announced, onSubmit } = useAwardsForm({ basePath });
  const state = useMemo(() => ({ pending, submitted, announced }), [pending, submitted, announced]);
  return (
    <AwardsFormContext value={state}>
      <Form action={basePath} onSubmit={onSubmit}>
        {children}
      </Form>
    </AwardsFormContext>
  );
};
