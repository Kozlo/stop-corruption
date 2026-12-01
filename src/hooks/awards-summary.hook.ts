import { useContext, useEffect, useRef } from 'react';
import { AwardsFormContext } from '@/lib/awards-form-context';

/** The summary's element, and whether the form's query is pending; focuses the element when the answer after a submit is in. */
export const useAwardsSummary = () => {
  const { pending, submitted, announced } = useContext(AwardsFormContext);
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!submitted || pending) return;
    ref.current?.focus();
    announced();
  }, [submitted, pending, announced]);
  return { ref, pending };
};
