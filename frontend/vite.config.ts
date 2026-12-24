import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiProxyTarget = env.VITE_API_PROXY_TARGET || 'https://kyraa-backend.onrender.com';
  return {
  plugins: [react(), tailwindcss()],
  server: {
    port: 3000,
    strictPort: true,
    host: true,
    proxy: {
      '/api': { target: apiProxyTarget, changeOrigin: true, secure: true },
      '/uploads': { target: apiProxyTarget, changeOrigin: true, secure: true },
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
  };
});

