import { setTimeout as wait } from 'node:timers/promises';
import { check, reaches, read, shoot } from './smoke-page.ts';
import { finishFirstLevels, openCastle3 } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

const TOP_CENTRE = { x: 422, y: 20 } as const;
const HOLD = 3300;
const RESTING_THUMB = 1500;
const TWO_REPORTS = 2500;

const press = async (page: Page, time: number): Promise<void> => {
  await page.touchscreen.touchStart(TOP_CENTRE.x, TOP_CENTRE.y);
  await wait(time);
  await page.touchscreen.touchEnd();
};

const readoutOf = async (page: Page): Promise<string> =>
  page.evaluate(() => document.querySelector('.speed-readout')?.textContent ?? '');

export const readoutChecks = async (page: Page, url: string): Promise<void> => {
  await finishFirstLevels(page);
  await page.goto(url);
  await openCastle3(page);
  await reaches(page, 'build');
  await press(page, RESTING_THUMB);
  await wait(HOLD);
  check('readout: a short press does not open it', (await readoutOf(page)) === '');
  await press(page, HOLD);
  await wait(TWO_REPORTS);
  const text = await readoutOf(page);
  const isComplete = /^\d+ fps · \d+ slow of [1-9]\d* · longest \d+ ms\nrun [1-9]\d* ms · longest [1-9]\d* ms$/u.test(
    text
  );
  check('readout: a hold of 3 s at the top shows the speed', isComplete, text.replace('\n', ' · '));
  await shoot(page, 'readout');
  await press(page, HOLD);
  check('readout: a second hold closes it', (await readoutOf(page)) === '');
  check(
    'readout: the level is as before',
    (await read(page, 'phase')) === 'build' && (await read(page, 'menu')) === ''
  );
};
