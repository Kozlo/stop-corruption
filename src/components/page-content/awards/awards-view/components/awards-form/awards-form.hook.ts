import { useRouter } from 'next/navigation';
import { useCallback, useState, useTransition, type FormEvent } from 'react';
import { awardsQueryToParams, parseAwardsQuery } from '@/lib/awards-query';
import { buildQueryString } from '@/utils/build-query-string';
import { useListNavigation } from '@/hooks/list-navigation.hook';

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
 * (`decided-desc`) that `parseAwardsQuery` reads as `sort` and `direction`. The form
 * keeps its `action`, so before the page has hydrated a submit is an ordinary GET. The page
 * keeps its scroll position (`scroll: false`), and the links inside the page to another view of
 * the list (sort, page, a company, a buyer) load the same way (`useListNavigation`).
 */
export const useAwardsForm = ({ basePath }: { basePath: string }) => {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [submitted, setSubmitted] = useState(false);
  const announced = useCallback(() => setSubmitted(false), []);
  const push = useCallback(
    (href: string, options: { scroll: boolean }) => router.push(href, options),
    [router]
  );
  useListNavigation({ basePath, push, startTransition });
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = awardsQueryToParams(
      parseAwardsQuery(textFields(new FormData(event.currentTarget)))
    );
    setSubmitted(true);
    startTransition(() =>
      router.push(`${basePath}${buildQueryString({ params })}`, { scroll: false })
    );
  };
  return { pending, submitted, announced, onSubmit };
};
