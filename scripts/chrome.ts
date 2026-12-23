import { launch, type Browser, type Page } from 'puppeteer-core';
import { setPageClock } from './page-clock.ts';

const CHROME = process.env['CHROME'] ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const IPHONE_12 = { width: 844, height: 390, isMobile: true, hasTouch: true, isLandscape: true } as const;

export const withPage = async (sharpness: number, use: (page: Page) => Promise<void>): Promise<void> => {
  const browser: Browser = await launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    await page.setViewport({ ...IPHONE_12, deviceScaleFactor: sharpness });
    await setPageClock(page);
    await use(page);
  } finally {
    await browser.close();
  }
};
