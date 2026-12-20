import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

const isGhPages = process.env.GITHUB_PAGES === 'true';
const base = isGhPages ? '/vaxie/' : '/';

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['img/*'],
      manifest: {
        name: 'Vaxie — Carteira de Vacinação Digital',
        short_name: 'Vaxie',
        description: 'Carteira de vacinação digital internacional que funciona em qualquer país.',
        theme_color: '#3d9ba1',
        background_color: '#E6F4F4',
        display: 'standalone',
        orientation: 'portrait',
        start_url: base,
        icons: [
          {
            src: 'img/onboarding-passport.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2,png,jpg,jpeg,svg}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/restcountries\.com\/v3\.1\/.*/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'vaxie-countries-cache',
              expiration: { maxEntries: 30, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },
        ],
      },
    }),
  ],
});
