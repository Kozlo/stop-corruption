import { useRef, useSyncExternalStore, type ChangeEvent } from 'react';

const never = () => () => undefined;

/** Whether the change came from the open list: the field's button still says so while it is chosen. */
const isListOpen = (select: HTMLSelectElement): boolean =>
  select.parentElement?.querySelector('[aria-expanded="true"]') != null;

/**
 * Sends the form as soon as an order is chosen. An order picked from the open list is a choice
 * made, so it goes at once. One reached by typing on the closed field may only be on the way to
 * another ("B" is already "Bidders: most first"), so it goes when the focus leaves the field.
 * `scripted` is false in the page as sent and true once it has hydrated: until then, and with no
 * script at all, the order needs its button.
 */
export const useAwardsSort = () => {
  const scripted = useSyncExternalStore(
    never,
    () => true,
    () => false
  );
  const waiting = useRef<HTMLFormElement | null>(null);
  const onChange = ({ currentTarget: select }: ChangeEvent<HTMLSelectElement>) => {
    if (isListOpen(select)) select.form?.requestSubmit();
    else waiting.current = select.form;
  };
  const onBlur = () => {
    waiting.current?.requestSubmit();
    waiting.current = null;
  };
  return { scripted, onChange, onBlur };
};
