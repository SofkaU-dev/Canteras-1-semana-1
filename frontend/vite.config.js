import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite es el bundler/dev-server del frontend.
// Esta configuración es mínima — Vite funciona bien con sus defaults.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
