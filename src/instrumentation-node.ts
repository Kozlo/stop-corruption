// The Node.js half of `instrumentation.ts`. Kept in its own file because
// `process.exit` is not available in the Edge runtime, and Next warns about it
// in any file that Edge could load.
export const checkEnvironment = async (): Promise<void> => {
  try {
    await import('@/lib/env');
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};
