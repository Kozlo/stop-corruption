'use client';

import type { ReactNode } from 'react';
import { Form } from '@nativefirst/ui';
import { useAwardsForm } from '@/hooks/awards-form.hook';
import { AwardsFormContext } from '@/lib/awards-form-context';

/**
 * The list's GET form. It is a client component to send the form without a
 * page load; the list page inside it stays a server component, passed as children.
 */
export const AwardsForm = ({ basePath, children }: { basePath: string; children: ReactNode }) => {
  const { pending, onSubmit } = useAwardsForm({ basePath });
  return (
    <AwardsFormContext value={pending}>
      <Form action={basePath} onSubmit={onSubmit}>
        {children}
      </Form>
    </AwardsFormContext>
  );
};
