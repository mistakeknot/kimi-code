import { loopbackOnly } from '../../../../scripts/vite-loopback';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import { depGraphPlugin } from './plugin/virtual-dep-graph';

const here = dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  root: resolve(here, 'web'),
  cacheDir: resolve(here, '.vite'),
  clearScreen: false,
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  server: {
    host: '127.0.0.1',
    port: 5187,
    strictPort: true,
  },
  plugins: [loopbackOnly(5187, 4173), react(), depGraphPlugin()],
  build: {
    outDir: resolve(here, '.local', 'web-dist'),
    emptyOutDir: true,
  },
});
