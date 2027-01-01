/* global process */
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Date du build : sert à la publication échelonnée des pages (data/metiers.js, champ publieLe)
  define: { __DATE_BUILD__: JSON.stringify(process.env.DATE_PUBLICATION || new Date().toISOString().slice(0, 10)) },
  server: {
    proxy: {
      '/api': 'http://localhost:3002',
      '/login': 'http://localhost:3002',
      '/logout': 'http://localhost:3002',
      '/contact': 'http://localhost:3002',
      '/admin': 'http://localhost:3002',
    }
  }
})
