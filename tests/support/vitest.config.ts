import { defineConfig } from 'vitest/config';

// Foundation helpers shared by the e2e server and the API test kit.
export default defineConfig({
  test: { name: 'support', environment: 'node', include: ['*.test.ts'] },
});
