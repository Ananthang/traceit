import {resolve} from 'node:path';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import {defineConfig} from 'vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      // shadcn CLI emits `@/lib/utils` imports; resolve them to the owned
      // primitives-internal `cn` so clsx/tailwind-merge stay confined there.
      '@/lib/utils': resolve('src/ui/primitives/cn.ts'),
      '@': resolve('src'),
    },
  },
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
        console_main_world: resolve('src/infrastructure/chrome/adapters/console_main_world.ts'),
        fetch_main_world: resolve('src/infrastructure/chrome/adapters/fetch_main_world.ts'),
        xhr_main_world: resolve('src/infrastructure/chrome/adapters/xhr_main_world.ts'),
        interaction_main_world: resolve('src/infrastructure/chrome/adapters/interaction_main_world.ts'),
      },
      output: {
        entryFileNames: 'assets/[name].js',
        chunkFileNames: 'assets/shared_[hash].js',
        assetFileNames: 'assets/[name]_[hash][extname]',
      },
    },
  },
});
