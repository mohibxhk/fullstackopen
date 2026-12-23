import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // in development the backend runs on its own port
    proxy: {
      '/api': 'http://localhost:3001',
    },
  },
})
