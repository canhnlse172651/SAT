import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react()],
  // 025 NFR-5 / NFR-8: the running release is identifiable (launch counts, update checks).
  define: {
    __SAT_VERSION__: JSON.stringify(process.env['SAT_VERSION'] ?? new Date().toISOString().slice(0, 16)),
  },
  resolve: {
    // Dev server, build and tests consume shared sources directly (no rebuild loop); type checking
    // and the api use the published contract, packages/shared/dist.
    // 022: the conversation scripts are their own entry so only the S30 chunk loads them (listed first: more specific)
    alias: [
      {
        find: '@sat/shared/conversation-scripts',
        replacement: fileURLToPath(
          new URL('../../packages/shared/src/conversation/scripts.ts', import.meta.url),
        ),
      },
      {
        find: '@sat/shared',
        replacement: fileURLToPath(new URL('../../packages/shared/src/index.ts', import.meta.url)),
      },
    ],
  },
  server: {
    port: 5173,
    // Same-origin in dev as in production (the API serves the SPA), so no CORS configuration exists.
    proxy: { '/api': 'http://localhost:3000' },
  },
  build: { sourcemap: true },
  test: {
    name: 'web',
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
});
