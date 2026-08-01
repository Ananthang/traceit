import {resolve} from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    outDir: 'dist/extension',
    emptyOutDir: true,
    sourcemap: true,
    rollupOptions: {
      input: {
        popup: resolve('src/app/popup/index.html'),
        workspace: resolve('src/app/workspace/index.html'),
        settings: resolve('src/app/settings/index.html'),
        offscreen: resolve(
          'src/infrastructure/chrome/offscreen-recorder/index.html',
        ),
        service_worker: resolve(
          'src/infrastructure/chrome/coordinator/service_worker.ts',
        ),
        hud: resolve('src/app/hud/content_script.ts'),
        toolbar: resolve('src/app/toolbar/toolbar_projection.ts'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/shared_[hash].js',
        assetFileNames: 'assets/[name]_[hash][extname]',
      },
    },
  },
});
