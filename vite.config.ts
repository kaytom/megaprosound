import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // When a real backend exists, point VITE_API_BASE_URL at "/api" and
    // uncomment the proxy below so local dev forwards API calls to it.
    // proxy: { '/api': 'http://localhost:8080' },
  },
  build: {
    // iOS/iPadOS 15+, macOS Safari 15+ and every evergreen browser
    // (Chrome/Edge/Samsung Internet/Firefox from 2021 onwards)
    target: ['es2020', 'safari15', 'ios15', 'chrome87', 'firefox78', 'edge88'],
    cssTarget: ['safari15', 'ios15', 'chrome87', 'firefox78', 'edge88'],
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'react-router-dom'],
        },
      },
    },
  },
});
