import { setTimeout as wait } from 'node:timers/promises';
import { setPageClock } from './page-clock.ts';
import { winCastle3 } from './smoke-level.ts';
import { check, reaches, read, shoot, shows, tap } from './smoke-page.ts';
import { finishFirstLevels } from './smoke-progress.ts';
import { NEARLY_USED, startWith } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

const CASTLE_DOOR = { x: 318, y: 230 } as const;
const LEVEL_3 = { x: 359, y: 166 } as const;
const ARROW = { x: 738, y: 58 } as const;
const BACK = { x: 70, y: 25 } as const;
const GO = { x: 98, y: 308 } as const;
const FIRST_GAP = { x: 208, y: 206 } as const;
const FAN_AT_THE_FIRST_GAP = { x: 208, y: 297 } as const;
const EMPTY_PLACE = { x: 620, y: 40 } as const;
const PROFESSOR = { x: 90, y: 260 } as const;
const IN_THE_GOODBYE = 3000;
const FAST = 20;
const PRESS_EVERY = 1000;
const PRESSES_PAST_THE_ALLOWANCE = 16;
const IN_THE_ALLOWANCE = 8000;

export const isNight = async (page: Page): Promise<boolean> =>
  (await shows(page, '.night-title')) && (await page.$('.door')) === null;

const openLastLevel = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place [data-sun="sunset"]');
  await tap(page, [LEVEL_3]);
};

const playLastLevel = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await openLastLevel(page);
  check('sessions: a sunset shows before the last level', await shows(page, '.last-level-cue'));
  await shoot(page, 'last-level-cue');
  check('sessions: the last level opens after it', await shows(page, '.level[data-last="true"]'));
  check('sessions: the last level can be won', await winCastle3(page));
  check('sessions: the arrow shows after the last ending', await shows(page, '.arrow.onward'));
  await shoot(page, 'last-level-ended');
  await tap(page, [GO, FIRST_GAP]);
  await wait(500);
  check('sessions: go does not work after the last ending', (await read(page, 'phase')) === 'ended');
};

const sayGoodbye = async (page: Page): Promise<void> => {
  await tap(page, [ARROW]);
  check('sessions: the arrow starts the goodbye', await shows(page, '.workshop-goodbye'));
  await wait(IN_THE_GOODBYE);
  await shoot(page, 'goodbye');
  check('sessions: the night follows the goodbye', await isNight(page));
  await shoot(page, 'night');
  await tap(page, [CASTLE_DOOR, PROFESSOR]);
  await wait(500);
  check('sessions: her taps do nothing at night', await isNight(page));
  await page.reload({ waitUntil: 'networkidle2' });
  check('sessions: the night stays after a new start', await isNight(page));
};

const leaveLastLevel = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await openLastLevel(page);
  await shows(page, '.level[data-last="true"]');
  await tap(page, [BACK]);
  check('sessions: the way back starts the goodbye', await shows(page, '.workshop-goodbye'));
  await startWith(page, url, NEARLY_USED);
  await openLastLevel(page);
  await shows(page, '.level[data-last="true"]');
  await page.reload({ waitUntil: 'networkidle2' });
  check('sessions: a new start in the last level gives the night', await isNight(page));
};

const keepPressing = async (page: Page, times: number): Promise<void> => {
  if (times > 0) {
    await tap(page, [EMPTY_PLACE]);
    await wait(PRESS_EVERY);
    await keepPressing(page, times - 1);
  }
};

const failAfterTheAllowance = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await openLastLevel(page);
  await shows(page, '.level[data-last="true"]');
  await reaches(page, 'build');
  await tap(page, [FIRST_GAP, FAN_AT_THE_FIRST_GAP]);
  await keepPressing(page, PRESSES_PAST_THE_ALLOWANCE);
  check('no end: presses keep the last level open', (await read(page, 'phase')) === 'build');
  await tap(page, [GO]);
  check('no end: the goodbye does not cut the run', await reaches(page, 'reset'));
  check('no end: the goodbye starts after the failed run', await shows(page, '.workshop-goodbye'));
  const progress = await page.evaluate(() => localStorage.getItem('silly-machines:progress') ?? '');
  check('no end: her parts stay', progress.includes('"castle-3":["fan",null,null]'), progress);
};

const pressNothing = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await openLastLevel(page);
  await shows(page, '.level[data-last="true"]');
  await wait(IN_THE_ALLOWANCE);
  check('no end: the level stays open in the level allowance', (await page.$('.level')) !== null);
  check('no end: the goodbye starts when she presses nothing', await shows(page, '.workshop-goodbye'));
};

export const noEndChecks = async (page: Page, url: string): Promise<void> => {
  await setPageClock(page, FAST);
  await finishFirstLevels(page);
  await failAfterTheAllowance(page, url);
  await pressNothing(page, url);
};

export const lastLevelChecks = async (page: Page, url: string): Promise<void> => {
  await finishFirstLevels(page);
  await playLastLevel(page, url);
  await sayGoodbye(page);
  await leaveLastLevel(page, url);
};
