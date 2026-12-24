import { mkdir } from 'node:fs/promises';
import { withPage } from './chrome.ts';
import type { Page } from 'puppeteer-core';

const PAPER = '#f1e8d4';
const SPLASHES = {
  portrait: { width: 390, height: 844 },
  landscape: { width: 844, height: 390 },
} as const;
const SPLASH_SHARPNESS = 3;

const makeSplash = async (page: Page, name: keyof typeof SPLASHES): Promise<void> => {
  await page.setViewport({ ...SPLASHES[name], deviceScaleFactor: SPLASH_SHARPNESS });
  await page.setContent(`<body style="margin:0;background:${PAPER}"></body>`, { waitUntil: 'load' });
  await page.screenshot({ path: `public/splash/iphone-12-${name}.png` });
};

await mkdir('public/splash', { recursive: true });
await withPage(1, async (page) => {
  await makeSplash(page, 'portrait');
  await makeSplash(page, 'landscape');
});
