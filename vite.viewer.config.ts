import {resolve} from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  root: resolve('src/app/viewer'),
  base: './',
  publicDir: false,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@/lib/utils': resolve('src/ui/primitives/cn.ts'),
      '@': resolve('src'),
    },
  },
  build: {
    outDir: resolve('dist/viewer'),
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        viewer: resolve('src/app/viewer/index.html'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/shared_[hash].js',
        assetFileNames: 'assets/[name]_[hash][extname]',
      },
    },
  },
});
