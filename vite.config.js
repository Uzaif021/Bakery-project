import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Sweet Crumbs Bakery is a frontend-only SPA. No proxy, server, or API configuration is used.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
});
