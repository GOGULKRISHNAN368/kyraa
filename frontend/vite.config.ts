import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    strictPort: true,
    host: true,
    proxy: {
      '/api': { target: 'http://127.0.0.1:5000', changeOrigin: true },
      '/uploads': { target: 'http://127.0.0.1:5000', changeOrigin: true },
      '/aza-cdn': {
        target: 'https://static3.azafashions.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/aza-cdn/, ''),
        headers: {
          Referer: 'https://www.azafashions.com/'
        }
      }
    }
  }
});

