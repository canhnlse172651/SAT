import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';

/**
 * The start-up modules main.tsx imports dynamically, one boot task each (V26-99 round 2), and (019 NFR-1, 2026-12-10)
 * the tiny boot loader of S26 (`village-boot.ts`, ≈ 3 KB): when the app opens at S26 it starts the town's worker at
 * once instead of a round trip later (on a phone network that was ≈ 0,7 s behind the start-up files).
 */
const BOOT_MODULES =
  /[\\/]src[\\/](app[\\/](start|router|mount)|features[\\/]village[\\/]village-boot)\.tsx?$/;

/**
 * V26-99 round 2: main.tsx evaluates the start-up code in separate tasks through dynamic imports. So that they cost no
 * extra round trip, their chunks (and the CSS they import) are fetched with the page: modulepreload / stylesheet links
 * in index.html, like Vite writes for the entry's static imports.
 */
function preloadBootChunks(): Plugin {
  let base = '/';
  return {
    name: 'sat-preload-boot-chunks',
    apply: 'build',
    configResolved(config) {
      base = config.base;
    },
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const { bundle, chunk: entry } = ctx;
        if (!bundle || !entry) return [];
        const seen = new Set<string>([entry.fileName, ...entry.imports]);
        const scripts: string[] = [];
        const styles = new Set<string>(entry.viteMetadata?.importedCss ?? []);
        const css: string[] = [];
        // Chunks Vite already preloads (the entry's static graph) and chunks visited before are skipped.
        const visit = (file: string) => {
          const c = bundle[file];
          if (seen.has(file) || !c || c.type !== 'chunk') return;
          seen.add(file);
          scripts.push(file);
          for (const s of c.viteMetadata?.importedCss ?? []) {
            if (styles.has(s)) continue;
            styles.add(s);
            css.push(s);
          }
          for (const dep of c.imports) visit(dep);
        };
        for (const file of entry.dynamicImports) {
          const c = bundle[file];
          if (c?.type === 'chunk' && c.facadeModuleId && BOOT_MODULES.test(c.facadeModuleId))
            visit(file);
        }
        return [
          ...scripts.map((f) => ({
            tag: 'link',
            attrs: { rel: 'modulepreload', crossorigin: true, href: base + f },
            injectTo: 'head' as const,
          })),
          ...css.map((f) => ({
            tag: 'link',
            attrs: { rel: 'stylesheet', crossorigin: true, href: base + f },
            injectTo: 'head' as const,
          })),
        ];
      },
    },
  };
}

export default defineConfig({
  plugins: [react(), preloadBootChunks()],
  // 025 NFR-5 / NFR-8: the running release is identifiable (launch counts, update checks).
  define: {
    __SAT_VERSION__: JSON.stringify(
      process.env['SAT_VERSION'] ?? new Date().toISOString().slice(0, 16),
    ),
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
