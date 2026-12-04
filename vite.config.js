import path from 'path'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  resolve: {
    alias: {
      '@fonts': path.resolve(import.meta.dirname, 'src/assets/fonts'),
      '@images': path.resolve(import.meta.dirname, 'src/assets'),
    },
  },
  plugins: [tailwindcss()],
  esbuild: {
    drop: process.env.NODE_ENV === 'production' ? ['console', 'debugger'] : [],
  },
  server: {
    cors: true,
  },
})
