import type { Page } from 'puppeteer-core';

const MORNING = 10;

export const pageMorning = (): number => new Date().setHours(MORNING, 0, 0, 0);

export const setPageClock = async (page: Page, speed = 1): Promise<void> => {
  await page.evaluateOnNewDocument(
    (start, factor) => {
      const repeat = window.setInterval.bind(window);
      Date.now = () => Math.round(start + performance.now() * factor);
      Object.assign(window, { setInterval: (run: () => void, ms: number) => repeat(run, ms / factor) });
    },
    pageMorning(),
    speed
  );
};
