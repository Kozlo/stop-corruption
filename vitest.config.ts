import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

// `server-only` throws when anything but Next.js's server build loads it, and
// services and `src/lib/env.ts` carry it: the tests load its empty module
// instead. Found through the package's own entry, since the folder may be
// hoisted (a workspace) or not (an app).
const serverOnlyEntry = createRequire(import.meta.url).resolve('server-only');

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
      'server-only': path.join(path.dirname(serverOnlyEntry), 'empty.js'),
    },
  },
  test: {
    // Two projects: `*.test.ts` is logic and runs in Node; `*.test.tsx` renders
    // a component and runs in jsdom, with Testing Library cleaning up after each test.
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          include: ['src/**/*.test.ts', 'scripts/**/*.test.ts'],
          environment: 'node',
        },
      },
      {
        extends: true,
        test: {
          name: 'components',
          include: ['src/**/*.test.tsx'],
          environment: 'jsdom',
          setupFiles: ['./vitest.setup.ts'],
        },
      },
    ],
  },
});
