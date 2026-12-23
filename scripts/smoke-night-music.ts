import { setTimeout as wait } from 'node:timers/promises';
import { heardIn, hears, recordLoops } from './smoke-loops.ts';
import { check, shows, tap, type Point } from './smoke-page.ts';
import { finishFirstLevels } from './smoke-progress.ts';
import { NEARLY_USED, READY_TO_WAKE, startWith } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

const CASTLE_DOOR: Point = { x: 318, y: 230 };
const LEVEL_3: Point = { x: 359, y: 166 };
const BACK: Point = { x: 70, y: 25 };
const PROFESSOR: Point = { x: 90, y: 260 };
const LONG_ENOUGH_FOR_A_LOOP = 2500;

const sayGoodbye = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  check('night music: the last level has the loop of its place', await hears(page, ({ loops }) => loops !== ''));
  await tap(page, [LEVEL_3]);
  await shows(page, '.level[data-last="true"]');
  await tap(page, [BACK]);
  check('night music: the goodbye starts', await shows(page, '.workshop-goodbye'));
  check('night music: the loop fades out in the goodbye', await hears(page, ({ loops }) => loops === ''));
  const { starts } = await heardIn(page);
  await shows(page, '.night-title');
  await tap(page, [PROFESSOR]);
  await wait(LONG_ENOUGH_FOR_A_LOOP);
  check('night music: the night is silent, also after a tap', (await heardIn(page)).starts === starts);
};

const wakeUp = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, READY_TO_WAKE);
  await shows(page, '.night-title.ready');
  await tap(page, [PROFESSOR]);
  check('night music: the wake-up starts one loop', await hears(page, ({ loops }) => /^\d+$/u.test(loops)));
};

export const nightMusicChecks = async (page: Page, url: string): Promise<void> => {
  await recordLoops(page);
  await finishFirstLevels(page);
  await sayGoodbye(page, url);
  await wakeUp(page, url);
};
