import solid from '@solidjs/vite-plugin';
import { minimal2023Preset, type Preset } from '@vite-pwa/assets-generator/config';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { completePrecache } from './scripts/complete-precache.ts';

const PAPER = '#f1e8d4';
const ICON_YELLOW = '#f7d56a';
const LARGEST_STORED_FILE = 8 * 1024 * 1024;

const fullBleed = { padding: 0, resizeOptions: { fit: 'contain', background: ICON_YELLOW } } as const;
const iconPreset = {
  ...minimal2023Preset,
  transparent: { ...minimal2023Preset.transparent, padding: 0 },
  maskable: { ...minimal2023Preset.maskable, ...fullBleed },
  apple: { ...minimal2023Preset.apple, ...fullBleed },
} satisfies Preset;

export default defineConfig({
  base: '/silly-machines/',
  plugins: [
    solid(),
    VitePWA({
      registerType: 'prompt',
      injectRegister: false,
      pwaAssets: { image: 'public/icon.png', preset: iconPreset },
      manifest: {
        name: 'Silly Machines',
        short_name: 'Silly Machines',
        display: 'standalone',
        orientation: 'landscape',
        background_color: PAPER,
        theme_color: PAPER,
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,webp,m4a}'],
        maximumFileSizeToCacheInBytes: LARGEST_STORED_FILE,
      },
    }),
    completePrecache(),
  ],
});
