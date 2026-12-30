import { AsyncLocalStorage } from 'node:async_hooks';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import type { Point } from '../src/model/level.ts';
import type { Page } from 'puppeteer-core';

export const UPRIGHT = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } as const;
export const LONGEST_POP = 1200;
const SHOTS = process.env['SMOKE_SHOTS'];
const LONGEST_RUN = 25_000;
const LONGEST_CHANGE = 15_000;
const SECOND_TAP = 450;
const failures: string[] = [];
const group = new AsyncLocalStorage<string>();

export const check = (name: string, isRight: boolean, detail = ''): void => {
  const step = `[${group.getStore() ?? 'smoke'}] ${name}`;
  console.log(`${isRight ? 'PASS' : 'FAIL'}  ${step}${detail === '' ? '' : `  (${detail})`}`);
  if (!isRight) {
    failures.push(step);
  }
};

export const inGroup = async (name: string, play: () => Promise<void>): Promise<void> =>
  group.run(name, async () => {
    try {
      await play();
    } catch (error) {
      check('the steps go on to the end', false, error instanceof Error ? error.stack : String(error));
    }
  });

export const watchErrors = (page: Page): (() => void) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  return () => check('the page has no error', errors.length === 0, errors.join('; '));
};

export const report = (): void => {
  if (failures.length > 0) {
    throw new Error(`${failures.length} smoke checks failed:\n${failures.join('\n')}`);
  }
};

export const toScreen = (page: Page, { x, y }: Point): Point => {
  const { width, height } = page.viewport() ?? { width: 0, height: 0 };
  return height > width ? { x: width - y, y: x } : { x, y };
};

export const tap = async (page: Page, points: readonly Point[]): Promise<void> => {
  const [point, ...others] = points;
  if (!point) {
    return;
  }
  const { x, y } = toScreen(page, point);
  await page.touchscreen.tap(x, y);
  await tap(page, others);
};

export const tapOn = async (page: Page, selector: string): Promise<void> => {
  const { x, y } = await page.$eval(selector, (element) => {
    element.scrollIntoView({ block: 'center' });
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });
  await page.touchscreen.tap(x, y);
};

export const press = async (page: Page, { x, y }: Point, time: number): Promise<void> => {
  const finger = await page.touchscreen.touchStart(x, y);
  await wait(time);
  await finger.end();
};

export const read = async (page: Page, name: string): Promise<string> =>
  page.$eval('.level', (canvas, key) => canvas.getAttribute(`data-${key}`) ?? 'missing', name);

export const count = async (page: Page, selector: string): Promise<number> =>
  page.$$eval(selector, (elements) => elements.length);

export const comes = async (page: Page, selector: string, timeout = LONGEST_CHANGE): Promise<boolean> => {
  try {
    await page.waitForSelector(selector, { timeout });
    return true;
  } catch {
    return false;
  }
};

export const reaches = async (page: Page, phase: string): Promise<boolean> =>
  comes(page, `.level[data-phase="${phase}"]`, LONGEST_RUN);

export const shows = async (page: Page, selector: string): Promise<boolean> => {
  const isShown = await comes(page, selector);
  await wait(isShown ? SECOND_TAP : 0);
  return isShown;
};

export const finishedLook = (number: number, state = ''): string =>
  `.number${state}.finished[data-number="${number}"] :is(.castle-window, .face)`;

export const missingPictures = async (page: Page, screen: string, open: () => Promise<void>): Promise<number> => {
  await page.evaluate((selector) => {
    const look = (): void => {
      const shown = document.querySelector(selector);
      if (!shown) {
        requestAnimationFrame(look);
        return;
      }
      const missing = Array.from(shown.querySelectorAll('img')).filter((image) => image.naturalWidth === 0);
      document.body.setAttribute('data-missing-pictures', `${missing.length}`);
    };
    document.body.removeAttribute('data-missing-pictures');
    requestAnimationFrame(look);
  }, screen);
  await open();
  await comes(page, '[data-missing-pictures]');
  return page.$eval('body', (body) => Number(body.getAttribute('data-missing-pictures')));
};

export const shoot = async (page: Page, name: string): Promise<void> => {
  if (SHOTS !== undefined) {
    await mkdir(SHOTS, { recursive: true });
    await page.screenshot({ path: join(SHOTS, `${name}.png`) });
  }
};
