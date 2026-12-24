import { setTimeout as wait } from 'node:timers/promises';
import { GO } from '../src/model/stage.ts';
import { PROGRESS_KEY } from '../src/shell/progress.ts';
import { setPageClock } from './page-clock.ts';
import { winCastle11 } from './smoke-level.ts';
import { check, reaches, read, shoot, shows, tap } from './smoke-page.ts';
import {
  ARROW,
  BACK,
  CASTLE_11,
  CASTLE_DOOR,
  EMPTY_WALL,
  gapAt,
  numberAt,
  plateAt,
  PROFESSOR_IN_BED,
} from './smoke-points.ts';
import { finishLevels } from './smoke-progress.ts';
import { NEARLY_USED, startWith } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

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
  await tap(page, [numberAt(11)]);
};

const playLastLevel = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await openLastLevel(page);
  check('sessions: a sunset shows before the last level', await shows(page, '.last-level-cue'));
  await shoot(page, 'last-level-cue');
  check('sessions: the last level opens after it', await shows(page, '.level[data-last="true"]'));
  check('sessions: the last level can be won', await winCastle11(page));
  check('sessions: the arrow shows after the last ending', await shows(page, '.arrow.onward'));
  await shoot(page, 'last-level-ended');
  await tap(page, [GO, gapAt(CASTLE_11, 0)]);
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
  await tap(page, [CASTLE_DOOR, PROFESSOR_IN_BED]);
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
    await tap(page, [EMPTY_WALL]);
    await wait(PRESS_EVERY);
    await keepPressing(page, times - 1);
  }
};

const failAfterTheAllowance = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await openLastLevel(page);
  await shows(page, '.level[data-last="true"]');
  await reaches(page, 'build');
  await tap(page, [gapAt(CASTLE_11, 0), plateAt(CASTLE_11, 0, 'fan')]);
  await keepPressing(page, PRESSES_PAST_THE_ALLOWANCE);
  check('no end: presses keep the last level open', (await read(page, 'phase')) === 'build');
  await tap(page, [GO]);
  check('no end: the goodbye does not cut the run', await reaches(page, 'reset'));
  check('no end: the goodbye starts after the failed run', await shows(page, '.workshop-goodbye'));
  const progress = await page.evaluate((key) => localStorage.getItem(key) ?? '', PROGRESS_KEY);
  check('no end: her parts stay', progress.includes('"castle-11":["fan",null,null]'), progress);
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
  await finishLevels(page, 10);
  await failAfterTheAllowance(page, url);
  await pressNothing(page, url);
};

export const lastLevelChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await playLastLevel(page, url);
  await sayGoodbye(page);
  await leaveLastLevel(page, url);
};
