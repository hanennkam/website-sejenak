import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { seo } from './seo';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), seo()],
  build: { rollupOptions: { input: ['index.html', 'kru/index.html'] } },
});
