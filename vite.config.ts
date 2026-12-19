import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig(({ command }) => ({
  base: command === 'build' && process.env.GITHUB_PAGES === 'true' ? `/${process.env.GITHUB_REPOSITORY?.split('/')[1] || 'multichrono'}/` : '/',
  plugins: [react(), VitePWA({ registerType: 'autoUpdate', includeAssets: ['icon.svg'], manifest: { name: 'MultiChrono', short_name: 'MultiChrono', description: 'Chronomètre multiple pour une course', theme_color: '#102039', background_color: '#102039', display: 'standalone', start_url: '.', scope: '.', icons: [{ src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' }] }, workbox: { navigateFallback: 'index.html' } })]
}));
