import { setTimeout as wait } from 'node:timers/promises';
import { check, count, holdOn, reaches, shoot, shows, tapOn, textOf, toScreen, UPRIGHT } from './smoke-page.ts';
import {
  answerParentCheck,
  closeParentArea,
  goBack,
  goHome,
  openAnyLevel,
  openCastle,
  openGame,
  openLevel,
  openParentArea,
  openParentCheck,
  resetProgress,
  takeArrow,
  winLevel,
} from './smoke-player.ts';
import { finishLevels, storageOf } from './smoke-storage.ts';
import type { Page, TouchHandle } from 'puppeteer-core';

const SHORT_OF_THE_CHECK = 2500;
const PAST_THE_CHECK = 3300;
const SHORT_OF_THE_RESET = 7000;
const TWO_REPORTS = 2500;
const A_SETTING = 'silly-machines:smoke-setting';
const SPEED = /^\d+ fps · \d+ slow of [1-9]\d* · longest \d+ ms\nrun [1-9]\d* ms · longest [1-9]\d* ms$/u;

const passTheCheck = async (page: Page): Promise<void> => {
  check('parent: the only text of the workshop is the sign', (await textOf(page, '.workshop')) === 'Silly Machines');
  await holdOn(page, '.hold-pad', SHORT_OF_THE_CHECK);
  await wait(PAST_THE_CHECK);
  check('parent: a short press on the sign does nothing', (await count(page, '.parent-check')) === 0);
  check('parent: a hold of 3 s on the sign asks the question', await openParentCheck(page));
  check('parent: the release of the hold types nothing', (await textOf(page, '.parent-problem output')) === '?');
  await shoot(page, 'parent-check');
  const problem = await textOf(page, '.parent-problem');
  await answerParentCheck(page, 1);
  await wait(300);
  check('parent: a wrong answer closes the check', (await count(page, '.parent-check, .parent-area')) === 0);
  await openParentCheck(page);
  check('parent: the next check has another question', (await textOf(page, '.parent-problem')) !== problem);
  await answerParentCheck(page);
  check('parent: the correct answer opens the parent area', await shows(page, '.parent-area'));
};

const shootArea = async (page: Page, top: number): Promise<void> => {
  const { end, step } = await page.$eval(
    '.parent-area',
    (area, scroll) => {
      area.scrollTo(0, scroll);
      return { end: area.scrollHeight, step: area.clientHeight - 90 };
    },
    top
  );
  await wait(200);
  await shoot(page, `parent-area-${top}`);
  if (top + step < end) {
    await shootArea(page, top + step);
  }
};

const playAnyLevel = async (page: Page): Promise<void> => {
  const before = await storageOf(page);
  check('parent: "Open any level" opens the level', await openAnyLevel(page, 11));
  check('parent: the level can be won', await winLevel(page, 11));
  await takeArrow(page);
  check('parent: the arrow goes back to the parent area', await shows(page, '.parent-area'));
  const top = await page.$eval('.any-level', (section) => section.getBoundingClientRect().top);
  check('parent: the list of levels shows again', top >= 0 && top < 200, `${top} pt`);
  await openAnyLevel(page, 11);
  await goBack(page);
  check('parent: the way back goes to the parent area', await shows(page, '.parent-area'));
  const after = await storageOf(page);
  check('parent: "Open any level" changes no progress', after === before, after);
};

const showSpeed = async (page: Page): Promise<void> => {
  await tapOn(page, '.speed-switch');
  await closeParentArea(page);
  await openLevel(page, 11);
  await reaches(page, 'build');
  await wait(TWO_REPORTS);
  const text = await textOf(page, '.speed-readout');
  check('parent: the switch shows the speed over the game', SPEED.test(text), text.replace('\n', ' · '));
  await shoot(page, 'readout');
};

const hideSpeed = async (page: Page): Promise<void> => {
  await page.reload({ waitUntil: 'networkidle2' });
  await shows(page, '.workshop');
  check('parent: a new start of the app hides the speed', (await count(page, '.speed-readout')) === 0);
  await openParentArea(page);
  await tapOn(page, '.speed-switch');
  await tapOn(page, '.speed-switch');
  await closeParentArea(page);
  check('parent: the switch hides the speed again', (await count(page, '.speed-readout')) === 0);
};

const isFinished = async (page: Page): Promise<boolean> => {
  await openCastle(page);
  const text = await textOf(page, '.place');
  check('parent: the place shows only numbers', /^\d+$/u.test(text), text);
  const finished = await count(page, '.number.finished');
  await goHome(page);
  return finished > 0;
};

const deleteProgress = async (page: Page): Promise<void> => {
  check('parent: the child finished a level before the reset', await isFinished(page));
  await page.evaluate((key) => localStorage.setItem(key, 'on'), A_SETTING);
  await openParentArea(page);
  await holdOn(page, '.parent-reset', SHORT_OF_THE_RESET);
  await wait(SHORT_OF_THE_RESET / 4);
  await closeParentArea(page);
  check('parent: a hold of 7 s deletes nothing', await isFinished(page));
  await openParentArea(page);
  await resetProgress(page);
  await shoot(page, 'parent-reset');
  await closeParentArea(page);
  check('parent: a hold of 8 s deletes the progress', !(await isFinished(page)));
  await page.reload({ waitUntil: 'networkidle2' });
  check('parent: the progress is also deleted after a new start', !(await isFinished(page)));
  const setting = await page.evaluate((key) => localStorage.getItem(key), A_SETTING);
  check('parent: the reset keeps the other records', setting === 'on');
};

export const parentChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await openGame(page, url);
  await passTheCheck(page);
  await shootArea(page, 0);
  await playAnyLevel(page);
  await showSpeed(page);
  await winLevel(page, 11);
  await hideSpeed(page);
};

export const resetChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await openGame(page, url);
  await deleteProgress(page);
};

const moveUp = async (page: Page, finger: TouchHandle, height: number): Promise<void> => {
  if (height < 100) {
    return;
  }
  const { x, y } = toScreen(page, { x: 422, y: height });
  await finger.move(x, y);
  await wait(16);
  await moveUp(page, finger, height - 10);
};

const swipeUp = async (page: Page): Promise<void> => {
  const { x, y } = toScreen(page, { x: 422, y: 320 });
  const finger = await page.touchscreen.touchStart(x, y);
  await moveUp(page, finger, 310);
  await finger.end();
  await wait(500);
};

export const parentUprightChecks = async (page: Page, url: string): Promise<void> => {
  await page.setViewport(UPRIGHT);
  await openGame(page, url);
  await openParentCheck(page);
  await shoot(page, 'upright-parent-check');
  await answerParentCheck(page);
  check('parent upright: the check opens the parent area', await shows(page, '.parent-area'));
  await swipeUp(page);
  const top = await page.$eval('.parent-area', ({ scrollTop }) => scrollTop);
  check('parent upright: a swipe scrolls the turned area', top > 100, `${top} pt`);
  await shoot(page, 'upright-parent-area');
};
