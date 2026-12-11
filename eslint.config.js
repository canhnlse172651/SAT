import js from '@eslint/js';
import { defineConfig, globalIgnores } from 'eslint/config';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    '**/dist',
    '**/coverage',
    '.sdd',
    '.claude',
    '.playwright-mcp',
    // untracked local integration runs (not part of the project tree)
    'combine-module-test',
    'playwright-report',
    'test-results',
    // local runtime data (gitignored): dev database, uploads, snapshots
    'var',
  ]),
  {
    files: ['**/*.{js,mjs,ts,tsx}'],
    extends: [js.configs.recommended],
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended],
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  {
    files: ['apps/web/**/*.{ts,tsx}'],
    extends: [reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['apps/api/**/*.ts', 'scripts/**', 'tests/**', 'specs/*/testing/**', '*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
  {
    // QA scripts (constitution II: written and owned by the QA agent, never edited by the implementer) read the app's
    // QA hooks inside `page.evaluate`, where loosely typed window globals and inline `import()` types are the norm.
    files: ['specs/*/testing/**/*.ts'],
    // the lint gate checks they parse and import types correctly; their hygiene is the QA agent's (only it may edit them)
    linterOptions: { reportUnusedDisableDirectives: 'off' },
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/consistent-type-imports': ['error', { disallowTypeAnnotations: false }],
      '@typescript-eslint/no-unused-vars': 'off',
      '@typescript-eslint/no-unused-expressions': 'off',
      'no-useless-assignment': 'off',
      'no-useless-escape': 'off',
      'no-irregular-whitespace': 'off',
      'prefer-const': 'off',
    },
  },
  {
    // Static helpers loaded by the spec pages (specs/*/spec.html) run in the browser.
    files: ['specs/assets/**/*.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    // 025: hand-written static files served from the web root — the service worker and the offline page script.
    files: ['apps/web/public/sw.js'],
    languageOptions: { globals: globals.serviceworker },
  },
  {
    files: ['apps/web/public/*.js'],
    ignores: ['apps/web/public/sw.js'],
    languageOptions: { globals: globals.browser },
  },
  {
    // Nest DI needs value imports for constructor-injected classes; with these options
    // consistent-type-imports leaves decorated files alone instead of breaking the metadata.
    files: ['apps/api/**/*.ts'],
    languageOptions: {
      parserOptions: { emitDecoratorMetadata: true, experimentalDecorators: true },
    },
  },
]);
