// Runs once when the server starts. Checking the environment here makes a wrong
// variable stop the process (exit code 1) with its name in the message, not
// answer every request with a 500.
export const register = async (): Promise<void> => {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await (await import('@/instrumentation-node')).checkEnvironment();
  }
};
