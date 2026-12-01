export type GreetingResult =
  { status: 'idle' } | { status: 'success'; name: string } | { status: 'error' };
