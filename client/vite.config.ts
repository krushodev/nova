import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  css: {
    postcss: './postcss.config.js'
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false,
        configure: proxyServer => {
          proxyServer.on('error', err => {
            console.log('Proxy error:', err);
          });
          proxyServer.on('proxyReq', (_proxyReq, req) => {
            console.log('Sending request to target:', req.method, req.url);
          });
          proxyServer.on('proxyRes', (_proxyRes, req, res) => {
            console.log('Received response from target:', req.method, req.url, res.statusCode);
          });
        }
      },
      '/ws': {
        target: 'ws://localhost:8080',
        ws: true,
        changeOrigin: true
      }
    }
  }
});
