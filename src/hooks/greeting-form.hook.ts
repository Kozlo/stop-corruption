import { useActionState } from 'react';
import { greet } from '@/actions/greet';
import type { GreetingResult } from '@/types/greeting';

const IDLE: GreetingResult = { status: 'idle' };

// The wrapper drops React's state argument so the action keeps one parameter; the form is not promised to work without JavaScript.
export const useGreetingForm = () =>
  useActionState((_previous: GreetingResult, formData: FormData) => greet(formData), IDLE);
