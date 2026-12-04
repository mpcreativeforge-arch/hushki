import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

// BASE_PATH: "/hushki/" pro GitHub Pages, "/" pro vlastní doménu.
// Dvě stránky: aplikace (index.html) a přistávací stránka s blogem (o-aplikaci/index.html).
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: { main: resolve(__dirname, 'index.html'), landing: resolve(__dirname, 'o-aplikaci/index.html') },
    },
  },
});
