import { defineConfig } from 'vite'
import { loopbackOnly } from '../scripts/vite-loopback'

export default defineConfig({
  base: process.env.VITEPRESS_BASE || '/',
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  plugins: [loopbackOnly(5173, 4173)],
})
