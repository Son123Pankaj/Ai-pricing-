import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
export default defineConfig({
  base: process.env.VITE_BASE || '/', // e.g. VITE_BASE=/aipricing/ to host under a subfolder
  plugins: [react(), tailwindcss()],
  server: {proxy: {'/api': 'http://127.0.0.1:8787'}},
})
