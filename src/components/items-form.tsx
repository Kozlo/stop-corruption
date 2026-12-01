'use client';

import type { ReactNode } from 'react';
import { Form } from '@nativefirst/ui';
import { useItemsForm } from '@/hooks/items-form.hook';
import { ItemsFormContext } from '@/lib/items-form-context';

/**
 * The list's GET form. It is a client component to send the form without a
 * page load; the list page inside it stays a server component, passed as children.
 */
export const ItemsForm = ({ basePath, children }: { basePath: string; children: ReactNode }) => {
  const { pending, onSubmit } = useItemsForm({ basePath });
  return (
    <ItemsFormContext value={pending}>
      <Form action={basePath} onSubmit={onSubmit}>
        {children}
      </Form>
    </ItemsFormContext>
  );
};
