import { setTimeout as wait } from 'node:timers/promises';
import { winCastle3 } from './smoke-level.ts';
import { check, press, reaches, shoot, shows, tap, tapOn, toScreen } from './smoke-page.ts';
import { finishFirstLevels, openCastle3 } from './smoke-progress.ts';
import type { Page, TouchHandle } from 'puppeteer-core';

const SIGN = { x: 500, y: 80 } as const;
const CASTLE_DOOR = { x: 318, y: 230 } as const;
const BACK = { x: 70, y: 25 } as const;
const ARROW = { x: 738, y: 58 } as const;
const SHORT_OF_THE_CHECK = 2500;
const HOLD_FOR_THE_CHECK = 3300;
const SHORT_OF_THE_RESET = 7000;
export const HOLD_FOR_THE_RESET = 8400;
const TWO_REPORTS = 2500;
const A_SETTING = 'silly-machines:smoke-setting';
const UPRIGHT = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } as const;
const SPEED = /^\d+ fps · \d+ slow of [1-9]\d* · longest \d+ ms\nrun [1-9]\d* ms · longest [1-9]\d* ms$/u;

const count = async (page: Page, selector: string): Promise<number> =>
  page.$$eval(selector, (elements) => elements.length);

export const textOf = async (page: Page, selector: string): Promise<string> =>
  page.evaluate((path) => document.querySelector(path)?.textContent ?? '', selector);

export const storageOf = async (page: Page): Promise<string> =>
  page.evaluate(() =>
    JSON.stringify(Object.entries(localStorage).toSorted(([one], [other]) => one.localeCompare(other)))
  );

const holdSign = async (page: Page, time: number): Promise<void> => press(page, toScreen(page, SIGN), time);

const answerWith = async (page: Page, change: number): Promise<void> => {
  const [left = 0, right = 0] = ((await textOf(page, '.parent-problem')).match(/\d+/gu) ?? []).map(Number);
  const [first = '', second = ''] = String(left * right + change);
  await tapOn(page, `[data-key="${first}"]`);
  if (second !== '') {
    await tapOn(page, `[data-key="${second}"]`);
  }
  await tapOn(page, '[data-key="ok"]');
};

export const openParentArea = async (page: Page): Promise<boolean> => {
  await shows(page, '.workshop, .night-title');
  await holdSign(page, HOLD_FOR_THE_CHECK);
  await shows(page, '.parent-check');
  await answerWith(page, 0);
  return shows(page, '.parent-area');
};

export const closeParentArea = async (page: Page): Promise<void> => {
  await tapOn(page, '.parent-done');
  await shows(page, '.workshop');
};

const passTheCheck = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  check('parent: the only text of the workshop is the sign', (await textOf(page, '.workshop')) === 'Silly Machines');
  await holdSign(page, SHORT_OF_THE_CHECK);
  await wait(HOLD_FOR_THE_CHECK);
  check('parent: a short press on the sign does nothing', (await count(page, '.parent-check')) === 0);
  await holdSign(page, HOLD_FOR_THE_CHECK);
  check('parent: a hold of 3 s on the sign asks the question', await shows(page, '.parent-check'));
  check('parent: the release of the hold types nothing', (await textOf(page, '.parent-problem output')) === '?');
  await shoot(page, 'parent-check');
  const problem = await textOf(page, '.parent-problem');
  await answerWith(page, 1);
  await wait(300);
  check('parent: a wrong answer closes the check', (await count(page, '.parent-check, .parent-area')) === 0);
  await holdSign(page, HOLD_FOR_THE_CHECK);
  check('parent: the next check has another question', (await textOf(page, '.parent-problem')) !== problem);
  await answerWith(page, 0);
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

const openAnyLevel = async (page: Page): Promise<void> => {
  const before = await storageOf(page);
  await tapOn(page, '[data-level="castle-3"]');
  check('parent: "Open any level" opens the level', await shows(page, '.level[data-level="castle-3"]'));
  check('parent: the level can be won', await winCastle3(page));
  await shows(page, '.arrow.onward');
  await tap(page, [ARROW]);
  check('parent: the arrow goes back to the parent area', await shows(page, '.parent-area'));
  const top = await page.$eval('.any-level', (section) => section.getBoundingClientRect().top);
  check('parent: the list of levels shows again', top >= 0 && top < 200, `${top} pt`);
  await tapOn(page, '[data-level="castle-3"]');
  await shows(page, '.arrow.back');
  await tap(page, [BACK]);
  check('parent: the way back goes to the parent area', await shows(page, '.parent-area'));
  const after = await storageOf(page);
  check('parent: "Open any level" changes no progress', after === before, after);
};

const showSpeed = async (page: Page): Promise<void> => {
  await tapOn(page, '.speed-switch');
  await closeParentArea(page);
  await openCastle3(page);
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

export const holdReset = async (page: Page, time: number): Promise<void> => {
  const place = await page.$eval('.parent-reset', (button) => {
    button.scrollIntoView({ block: 'center' });
    const box = button.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });
  await press(page, place, time);
};

const isFinished = async (page: Page): Promise<boolean> => {
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  const text = await textOf(page, '.place');
  check('parent: the place shows only numbers', /^\d+$/u.test(text), text);
  const finished = await count(page, '.number.finished');
  await tap(page, [BACK]);
  await shows(page, '.workshop');
  return finished > 0;
};

const resetProgress = async (page: Page): Promise<void> => {
  check('parent: the child finished a level before the reset', await isFinished(page));
  await page.evaluate((key) => localStorage.setItem(key, 'on'), A_SETTING);
  await openParentArea(page);
  await holdReset(page, SHORT_OF_THE_RESET);
  await wait(SHORT_OF_THE_RESET / 4);
  await closeParentArea(page);
  check('parent: a hold of 7 s deletes nothing', await isFinished(page));
  await openParentArea(page);
  await holdReset(page, HOLD_FOR_THE_RESET);
  await shoot(page, 'parent-reset');
  await closeParentArea(page);
  check('parent: a hold of 8 s deletes the progress', !(await isFinished(page)));
  await page.reload({ waitUntil: 'networkidle2' });
  check('parent: the progress is also deleted after a new start', !(await isFinished(page)));
  const setting = await page.evaluate((key) => localStorage.getItem(key), A_SETTING);
  check('parent: the reset keeps the other records', setting === 'on');
};

export const parentChecks = async (page: Page, url: string): Promise<void> => {
  await finishFirstLevels(page);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await passTheCheck(page);
  await shootArea(page, 0);
  await openAnyLevel(page);
  await showSpeed(page);
  await winCastle3(page);
  await hideSpeed(page);
};

export const resetChecks = async (page: Page, url: string): Promise<void> => {
  await finishFirstLevels(page);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await resetProgress(page);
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
  await page.goto(url, { waitUntil: 'networkidle2' });
  await shows(page, '.workshop');
  await holdSign(page, HOLD_FOR_THE_CHECK);
  await shows(page, '.parent-check');
  await shoot(page, 'upright-parent-check');
  await answerWith(page, 0);
  check('parent upright: the check opens the parent area', await shows(page, '.parent-area'));
  await swipeUp(page);
  const top = await page.$eval('.parent-area', ({ scrollTop }) => scrollTop);
  check('parent upright: a swipe scrolls the turned area', top > 100, `${top} pt`);
  await shoot(page, 'upright-parent-area');
};
