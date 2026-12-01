'use client';

import { Button, Form, TextField } from '@nativefirst/ui';
import { useGreetingForm } from '@/hooks/greeting-form.hook';
import type { Dictionary } from '@/lib/i18n/dictionary';
import { formatMessage } from '@/utils/format-message';

/** The starter's one form: a field, a server action, and the outcome in the form's own messages. */
export const GreetingForm = ({ text }: { text: Dictionary['home']['form'] }) => {
  const [result, submit, pending] = useGreetingForm();
  return (
    <Form
      action={submit}
      error={result.status === 'error' ? text.error : undefined}
      success={
        result.status === 'success'
          ? formatMessage({ template: text.success, values: { name: result.name } })
          : undefined
      }
      actions={
        <Button type="submit" loading={pending}>
          {text.submit}
        </Button>
      }
    >
      <TextField label={text.nameLabel} name="name" autoComplete="given-name" required />
    </Form>
  );
};
