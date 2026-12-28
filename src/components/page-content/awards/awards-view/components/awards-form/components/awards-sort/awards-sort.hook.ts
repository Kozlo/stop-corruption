import { useContext, useSyncExternalStore, type ChangeEvent } from 'react';
import { AwardsFormContext } from '@/lib/awards-form-context';

const FIELD = 'order';

const subscribe = (onChange: () => void) => {
  document.addEventListener('change', onChange);
  return () => document.removeEventListener('change', onChange);
};

/** The order the field holds now: also one chosen before the page had hydrated. */
const readOrder = (): string | null =>
  document.querySelector<HTMLSelectElement>(`select[name="${FIELD}"]`)?.value ?? null;

/** Whether the change came from the open list: the field's button still says so while it is chosen. */
const isListOpen = (select: HTMLSelectElement): boolean =>
  select.parentElement?.querySelector('[aria-expanded="true"]') != null;

/**
 * Sends the form as soon as an order is picked from the open list: a choice made. An order
 * reached by typing on the closed field may only be on the way to another ("B" is already
 * "Bidders: most first"), and one picked before the page had hydrated was never seen here, so for
 * those the button comes back. `needsButton` is that: the field holds an order the list is not
 * in, and nothing is on its way. It is true in the page as sent, for a visitor with no script.
 */
export const useAwardsSort = ({ current }: { current: string }) => {
  const { pending } = useContext(AwardsFormContext);
  const chosen = useSyncExternalStore(subscribe, readOrder, () => null);
  const onChange = ({ currentTarget: select }: ChangeEvent<HTMLSelectElement>) => {
    if (isListOpen(select)) select.form?.requestSubmit();
  };
  return { name: FIELD, needsButton: chosen !== current && !pending, onChange };
};
