import { setTimeout as wait } from 'node:timers/promises';
import { check, comes, count, shoot, shows, tap, UPRIGHT } from './smoke-page.ts';
import {
  closeParentArea,
  goBack,
  goHome,
  openAnyLevel,
  openCastle,
  openGame,
  openLevel,
  openParentArea,
  takeArrow,
  tapNumber,
  winLevel,
} from './smoke-player.ts';
import { IN_THE_SIDE_ZONE } from './smoke-points.ts';
import { seenParts } from './smoke-storage.ts';
import type { Page } from 'puppeteer-core';

const MIDDLE = { x: 420, y: 200 } as const;
const OPENING = '.level[data-phase="opening"]';
const LONGEST_SCENE = 5000;
const SLOW_START = 700;
const SLOW_COMPUTER = 2000;

const startTheFirstLesson = async (page: Page, url: string): Promise<void> => {
  await openGame(page, url);
  await openCastle(page);
  await tapNumber(page, 1);
};

const endsByItself = async (page: Page): Promise<void> => {
  await page.waitForSelector('.new-part[data-part="cushion"]');
  const start = Date.now();
  check('new part: the professor acts', await comes(page, '.new-part[data-clip="pocket"]'));
  await page.waitForSelector(OPENING);
  const time = Date.now() - start;
  check('new part: the scene ends by itself in 5 s', time < LONGEST_SCENE + SLOW_COMPUTER, `${time} ms`);
  check('new part: a lesson shows only the part that it teaches', (await seenParts(page)) === '"cushion"');
};

const winTheFirstLesson = async (page: Page): Promise<void> => {
  await winLevel(page, 1);
  await takeArrow(page);
  await shows(page, '.number.open.next[data-number="2"]');
  await tapNumber(page, 2);
};

const skipTheSecond = async (page: Page): Promise<void> => {
  check('new part: the next lesson shows its part', await shows(page, '.new-part[data-part="boot"]'));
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
  await openLevel(page, 1);
  check('new part: no scene comes back after a reload', await shows(page, OPENING));
  check('new part: both parts stay seen', (await seenParts(page)) === '"cushion","boot"');
  await goHome(page);
};

const openByTheParent = async (page: Page): Promise<void> => {
  await openParentArea(page);
  await openAnyLevel(page, 11);
  check('new part: "Open any level" shows no scene', await shows(page, OPENING));
  await goBack(page);
  await shows(page, '.parent-area');
  await closeParentArea(page);
  check('new part: "Open any level" marks no part as seen', (await seenParts(page)) === '"cushion","boot"');
};

export const newPartChecks = async (page: Page, url: string): Promise<void> => {
  await startTheFirstLesson(page, url);
  await endsByItself(page);
  await winTheFirstLesson(page);
  await skipTheSecond(page);
  await stayAway(page);
  await openByTheParent(page);
};

export const newPartUprightChecks = async (page: Page, url: string): Promise<void> => {
  await page.setViewport(UPRIGHT);
  await startTheFirstLesson(page, url);
  check('new part upright: the scene shows', await shows(page, '.new-part .show'));
  await shoot(page, 'upright-new-part');
  await tap(page, [MIDDLE]);
  check('new part upright: a tap skips it', await shows(page, OPENING));
};
