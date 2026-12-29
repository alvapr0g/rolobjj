import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `--mode demo` arma un único archivo HTML con datos inventados, sin Firebase ni servidor.
export default defineConfig(({ mode }) => {
  const demo = mode === 'demo';
  return {
    plugins: [
      react(),
      tailwindcss(),
      demo
        ? viteSingleFile()
        : VitePWA({
            registerType: 'autoUpdate',
            manifest: {
              name: 'ROLO, bitácora de Jiu-Jitsu',
              short_name: 'ROLO',
              lang: 'es',
              start_url: '/',
              display: 'standalone',
              background_color: '#1f62dc',
              theme_color: '#1f62dc',
              icons: [
                { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
                { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
              ],
            },
            workbox: { globIgnores: ['**/countries-50m*'], globPatterns: ['**/*.{js,css,html,svg,woff2,json}'], navigateFallbackDenylist: [/^\/api\//] },
          }),
    ],
    resolve: {
      alias: { '@store': path.resolve(__dirname, demo ? 'src/data/demoStore.ts' : 'src/data/firebaseStore.ts') },
    },
    build: demo ? { outDir: 'dist-demo', copyPublicDir: false } : {},
    server: {
      // AI Studio desactiva HMR con DISABLE_HMR para evitar parpadeos.
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
