import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base './' keeps every asset path relative, so the built site works from any
// folder: github.io/<repo>/, Netlify, Vercel, or a plain static server.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  server: { host: true, port: 5173 },
  build: { target: 'es2020', assetsInlineLimit: 0 },
})
