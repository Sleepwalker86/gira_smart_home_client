import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { giraProxyPlugin } from './vite-plugin-gira-proxy'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [
    react(),
    giraProxyPlugin(),
  ],
  server: {
    host: true,
    port: 3000,
  },
})
