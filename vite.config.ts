import { readFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { blog } from './blog/plugin.ts'

/** Replaces `<!-- include path -->` in index.html with that file, so each figure lives in its own file. */
const includes: Plugin = {
  name: 'html-includes',
  transformIndexHtml: {
    order: 'pre',
    handler: (html) => html.replace(/<!-- include (\S+) -->/g, (_, path) => readFileSync(new URL(path, import.meta.url), 'utf8')),
  },
  handleHotUpdate({ file, server }) {
    if (file.includes('/src/figures/') || file.endsWith('/src/site.js')) server.ws.send({ type: 'full-reload' })
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), includes, blog()],
})
