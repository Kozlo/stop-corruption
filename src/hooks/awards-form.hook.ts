import { useRouter } from 'next/navigation';
import { useContext, useTransition, type FormEvent } from 'react';
import { AwardsFormContext } from '@/lib/awards-form-context';
import { awardsQueryToParams, parseAwardsQuery } from '@/lib/awards-query';
import { buildQueryString } from '@/utils/build-query-string';
import { splitOrder } from '@/utils/split-order';

const textFields = (data: FormData): Record<string, string> => {
  const fields: Record<string, string> = {};
  for (const [name, value] of data.entries()) {
    if (typeof value === 'string') fields[name] = value;
  }
  return fields;
};

/**
 * Sends the list's form without a page load: the address is built from the
 * fields through the same parse the page uses (so an empty or default field is
 * left out), and `router.push` runs in a transition, so the page the visitor
 * is on stays until the new one is ready. The sort select is one field
 * (`decided-desc`) that the address spells as `sort` and `direction`. The form
 * keeps its `action`, so before the page has hydrated a submit is an ordinary GET.
 */
export const useAwardsForm = ({ basePath }: { basePath: string }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const { order, ...fields } = textFields(new FormData(event.currentTarget));
    const params = awardsQueryToParams(
      parseAwardsQuery({ ...fields, ...splitOrder({ order: order ?? '' }) })
    );
    startTransition(() => router.push(`${basePath}${buildQueryString({ params })}`));
  };
  return { pending, onSubmit };
};

/** True while the form's new query is being answered. */
export const useAwardsFormPending = (): boolean => useContext(AwardsFormContext);
