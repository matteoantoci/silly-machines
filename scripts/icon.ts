import { mkdir, readFile } from 'node:fs/promises';
import { CHARACTERS } from '../src/ui/look/characters.ts';
import { withPage } from './chrome.ts';
import type { Page } from 'puppeteer-core';

const SKY = '#8fc7f3';
const PAPER = '#f1e8d4';
const ICON = 512;
const DRAGON = { left: 20, top: 56, width: 600 } as const;
const SPLASHES = {
  portrait: { width: 390, height: 844 },
  landscape: { width: 844, height: 390 },
} as const;
const SPLASH_SHARPNESS = 3;

const drawDragon = async (): Promise<string> => {
  const look = CHARACTERS['dragon'];
  if (!look) {
    throw new Error('The dragon has no look.');
  }
  const picture = await readFile(`src/ui/art/pictures/${look.picture}.webp`, 'base64');
  const { left, top, width } = DRAGON;
  const height = (width * look.height) / look.width;
  const radius = (look.pupil.radius * width) / look.width;
  const pupils = look.eyes.map(
    ({ x, y }) => `<circle cx="${left + x * width}" cy="${top + y * height}" r="${radius}" fill="#1d1a1a"/>`
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${ICON}" height="${ICON}" style="display:block">
    <rect width="100%" height="100%" fill="${SKY}"/>
    <image href="data:image/webp;base64,${picture}" x="${left}" y="${top}" width="${width}" height="${height}"/>
    ${pupils.join('')}
  </svg>`;
};

const showPage = async (page: Page, colour: string, body: string): Promise<void> =>
  page.setContent(`<body style="margin:0;background:${colour}">${body}</body>`, { waitUntil: 'load' });

const makeIcon = async (page: Page): Promise<void> => {
  await page.setViewport({ width: ICON, height: ICON, deviceScaleFactor: 1 });
  await showPage(page, SKY, await drawDragon());
  await page.screenshot({ path: 'public/icon.png' });
};

const makeSplash = async (page: Page, name: keyof typeof SPLASHES): Promise<void> => {
  await page.setViewport({ ...SPLASHES[name], deviceScaleFactor: SPLASH_SHARPNESS });
  await showPage(page, PAPER, '');
  await page.screenshot({ path: `public/splash/iphone-12-${name}.png` });
};

await mkdir('public/splash', { recursive: true });
await withPage(1, async (page) => {
  await makeIcon(page);
  await makeSplash(page, 'portrait');
  await makeSplash(page, 'landscape');
});
