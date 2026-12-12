import { defineConfig } from 'vitest/config';

// Pure logic of the perf harness (stats, budgets, summary); the browser runs are `sdd run perf`.
export default defineConfig({
  test: { name: 'perf', environment: 'node', include: ['*.test.ts'] },
});
