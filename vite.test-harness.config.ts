import {resolve} from 'node:path';

import {defineConfig} from 'vite';

/**
 * Story 1.2 AC 9 — a dedicated, non-production bundle that exposes the real
 * persistence adapter to the Playwright browser-lifecycle suite. It builds
 * into `dist/test-harness/`, outside the two roots `package_scan.mjs`
 * inspects (`dist/extension`, `dist/viewer`), so it never ships.
 */
export default defineConfig({
  root: resolve('tests/browser_lifecycle/harness'),
  base: './',
  publicDir: false,
  build: {
    outDir: resolve('dist/test-harness'),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        harness: resolve('tests/browser_lifecycle/harness/index.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/shared_[hash].js',
        assetFileNames: 'assets/[name]_[hash][extname]',
      },
    },
  },
});
