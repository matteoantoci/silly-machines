import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const PAPER = '#f1e8d4';
const LARGEST_STORED_FILE = 8 * 1024 * 1024;

export default defineConfig({
  base: '/silly-machines/',
  plugins: [
    solid(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      manifest: {
        name: 'Silly Machines',
        short_name: 'Silly Machines',
        display: 'standalone',
        orientation: 'landscape',
        background_color: PAPER,
        theme_color: PAPER,
      },
      workbox: { maximumFileSizeToCacheInBytes: LARGEST_STORED_FILE },
    }),
  ],
});
