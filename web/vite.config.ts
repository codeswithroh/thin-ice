import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url))

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@engine': path('./vendor/engine/thin-ice-engine.mjs'),
      '@data': path('../data'),
      '@': path('./src'),
    },
  },
  worker: { format: 'es' },
  server: { fs: { allow: [path('..')] } },
})
