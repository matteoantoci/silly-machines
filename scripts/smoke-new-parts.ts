import { setTimeout as wait } from 'node:timers/promises';
import { PROGRESS_KEY } from '../src/shell/progress.ts';
import { check, comes, count, shoot, shows, tap, tapOn, UPRIGHT } from './smoke-page.ts';
import { closeParentArea, openParentArea } from './smoke-parent.ts';
import { BACK, CASTLE_DOOR, IN_THE_SIDE_ZONE, numberAt } from './smoke-points.ts';
import type { Page } from 'puppeteer-core';

const MIDDLE = { x: 420, y: 200 } as const;
const OPENING = '.level[data-phase="opening"]';
const LONGEST_SCENE = 5000;
const SLOW_START = 700;
const SLOW_COMPUTER = 2000;

const seenParts = async (page: Page): Promise<string> =>
  page.evaluate((key) => /"seenParts":\[(.*?)\]/u.exec(localStorage.getItem(key) ?? '')?.[1] ?? '', PROGRESS_KEY);

const openLevel1 = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  await tap(page, [numberAt(1)]);
};

const endsByItself = async (page: Page): Promise<void> => {
  await page.waitForSelector('.new-part[data-part="cheese"]');
  const start = Date.now();
  check('new part: the professor acts', await comes(page, '.new-part[data-clip="pocket"]'));
  await page.waitForSelector('.new-part[data-part="cushion"]');
  const time = Date.now() - start;
  check('new part: the scene ends by itself in 5 s', time < LONGEST_SCENE + SLOW_COMPUTER, `${time} ms`);
  check('new part: the first part is seen', (await seenParts(page)) === '"cheese"');
};

const skipTheSecond = async (page: Page): Promise<void> => {
  await wait(SLOW_START);
  await shoot(page, 'new-part');
  await tap(page, [IN_THE_SIDE_ZONE]);
  check('new part: a hand at the side of the screen skips nothing', (await count(page, '.new-part')) === 1);
  await tap(page, [MIDDLE, MIDDLE]);
  check('new part: the level opens after its last new part', await shows(page, OPENING));
  check('new part: a double tap skips the scene and nothing else', (await count(page, OPENING)) === 1);
};

const stayAway = async (page: Page): Promise<void> => {
  await page.reload({ waitUntil: 'networkidle2' });
  await openLevel1(page);
  check('new part: no scene comes back after a reload', await shows(page, OPENING));
  check('new part: both parts stay seen', (await seenParts(page)) === '"cheese","cushion"');
  await tap(page, [BACK]);
  await shows(page, '.place');
  await tap(page, [BACK]);
};

const openByTheParent = async (page: Page): Promise<void> => {
  await openParentArea(page);
  await tapOn(page, '[data-level="castle-3"]');
  check('new part: "Open any level" shows no scene', await shows(page, OPENING));
  await tap(page, [BACK]);
  await shows(page, '.parent-area');
  await closeParentArea(page);
  check('new part: "Open any level" marks no part as seen', (await seenParts(page)) === '"cheese","cushion"');
};

export const newPartChecks = async (page: Page, url: string): Promise<void> => {
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openLevel1(page);
  await endsByItself(page);
  await skipTheSecond(page);
  await stayAway(page);
  await openByTheParent(page);
};

export const newPartUprightChecks = async (page: Page, url: string): Promise<void> => {
  await page.setViewport(UPRIGHT);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openLevel1(page);
  check('new part upright: the scene shows', await shows(page, '.new-part .show'));
  await shoot(page, 'upright-new-part');
  await tap(page, [MIDDLE]);
  check('new part upright: a tap skips it', await shows(page, '.new-part[data-part="cushion"]'));
};
