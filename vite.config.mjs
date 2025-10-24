// vite.config.mjs
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist',
  },
  manifest:{
    "name": "Inside App",
    "short_name": "Inside",
    "start_url": "/dashboard",
    "display": "standalone",
    "background_color": "#ffffff",
    "theme_color": "#4f46e5",
  "icons": [
  {
    "src": "logo.svg",
    "sizes": "192x192",
    "type": "image/svg"
  },
  {
    "src": "logo.svg",
    "sizes": "512x512",
    "type": "image/svg"
  }
  ]
  }
});
