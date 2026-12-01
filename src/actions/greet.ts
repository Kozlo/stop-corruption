'use server';

import { z } from 'zod';
import { receiveName } from '@/services/greeting';
import type { GreetingResult } from '@/types/greeting';

const schema = z.object({ name: z.string().trim().min(1).max(50) });

/** Validates the form on the server, hands the name to the service, and says how it went. */
export const greet = async (formData: FormData): Promise<GreetingResult> => {
  const parsed = schema.safeParse({ name: formData.get('name') });
  if (!parsed.success) return { status: 'error' };
  const { name } = await receiveName({ name: parsed.data.name });
  return { status: 'success', name };
};
