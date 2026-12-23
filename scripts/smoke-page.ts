import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import type { Page } from 'puppeteer-core';

export interface Point {
  readonly x: number;
  readonly y: number;
}

const SHOTS = process.env['SMOKE_SHOTS'];
const LONGEST_RUN = 25_000;
const results: string[] = [];

export const check = (name: string, isRight: boolean, detail = ''): void => {
  results.push(`${isRight ? 'PASS' : 'FAIL'}  ${name}${detail === '' ? '' : `  (${detail})`}`);
};

export const report = (): void => {
  console.log(results.join('\n'));
  const failures = results.filter((line) => line.startsWith('FAIL'));
  if (failures.length > 0) {
    throw new Error(`${failures.length} smoke checks failed.`);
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

export const read = async (page: Page, name: string): Promise<string> =>
  page.$eval('.level', (canvas, key) => canvas.getAttribute(`data-${key}`) ?? 'missing', name);

export const reaches = async (page: Page, phase: string): Promise<boolean> => {
  try {
    await page.waitForSelector(`.level[data-phase="${phase}"]`, { timeout: LONGEST_RUN });
    return true;
  } catch {
    return false;
  }
};

export const shoot = async (page: Page, name: string): Promise<void> => {
  if (SHOTS !== undefined) {
    await mkdir(SHOTS, { recursive: true });
    await page.screenshot({ path: join(SHOTS, `${name}.png`) });
  }
};
