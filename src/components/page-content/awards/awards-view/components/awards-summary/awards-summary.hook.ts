import { useContext, useEffect, useRef } from 'react';
import { AwardsFormContext } from '@/lib/awards-form-context';

/**
 * The summary's element, and whether the form's query is pending. When the answer after a submit
 * is in, the element takes the focus if the new page has dropped it (the field or button that sent
 * the form is made again with the new query). A visitor who has gone on to something else keeps
 * it: an order typed on the closed sort field is sent when they leave the field.
 */
export const useAwardsSummary = () => {
  const { pending, submitted, announced } = useContext(AwardsFormContext);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!submitted || pending) return;
    if (document.activeElement === null || document.activeElement === document.body)
      ref.current?.focus();
    announced();
  }, [submitted, pending, announced]);
  return { ref, pending };
};
