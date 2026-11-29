import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
      // MSW's cookie library only needs getDomain(); skip the 110 KB public-suffix list.
      { find: /^tldts$/, replacement: fileURLToPath(new URL('./src/infrastructure/mock-api/tldts-lite.ts', import.meta.url)) },
    ],
  },
})
