import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  base: './',
  plugins: [react()],
  // Keep the art as separate, cacheable files rather than data URLs inside the script.
  build: { assetsInlineLimit: 0 },
})
