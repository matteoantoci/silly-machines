import { setTimeout as wait } from 'node:timers/promises';
import { isNight } from './smoke-last-level.ts';
import { check, shoot, shows, tap } from './smoke-page.ts';
import { finishFirstLevels } from './smoke-progress.ts';
import { ASLEEP_FOR_AN_HOUR, NEARLY_USED, READY_TO_WAKE, sessionKind, startWith } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

const CASTLE_DOOR = { x: 318, y: 230 } as const;
const LEVEL_3 = { x: 359, y: 166 } as const;
const BACK = { x: 70, y: 25 } as const;
const PROFESSOR = { x: 90, y: 260 } as const;
const EMPTY_WALL = { x: 620, y: 250 } as const;
const LONGEST_SCENE = 15_000;
const STIR = 1700;
const UPRIGHT = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } as const;

const comes = async (page: Page, selector: string): Promise<boolean> => {
  try {
    await page.waitForSelector(selector, { timeout: LONGEST_SCENE });
    return true;
  } catch {
    return false;
  }
};

const count = async (page: Page, selector: string): Promise<number> =>
  page.$$eval(selector, (elements) => elements.length);

const digits = async (page: Page): Promise<string> =>
  page.$eval('.screen', ({ textContent }) => textContent.replaceAll(/\D/gu, ''));

const openTheLastLevel = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place [data-sun="sunset"]');
  await tap(page, [LEVEL_3]);
};

const watchTheSunset = async (page: Page): Promise<void> => {
  check(
    'scenes: the professor stands in the sunset',
    await comes(page, '.last-level-cue .professor .lids-and-mouth g')
  );
  check('scenes: the sunset shows no number', (await digits(page)) === '');
  await tap(page, [EMPTY_WALL]);
  check('scenes: a tap does not skip the sunset', (await count(page, '.last-level-cue')) === 1);
  await shoot(page, 'scene-sunset');
  await shows(page, '.level[data-last="true"]');
};

const watchTheGoodbye = async (page: Page): Promise<void> => {
  await tap(page, [BACK]);
  check('scenes: he puts on his night cap', await comes(page, '.workshop-goodbye .professor .night-cap'));
  check('scenes: the goodbye shows no number', (await digits(page)) === '');
  check('scenes: he goes under his blanket', await comes(page, '.workshop-goodbye .blanket'));
  check('scenes: the lamps are still on', (await count(page, '.lamp-light.off')) === 0);
  await tap(page, [CASTLE_DOOR, PROFESSOR]);
  check('scenes: the lamps go off after it', await comes(page, '.workshop-goodbye .lamp-light.off'));
  await shoot(page, 'scene-goodbye');
  check('scenes: the night follows', await isNight(page));
};

const tapAtNight = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, ASLEEP_FOR_AN_HOUR);
  await isNight(page);
  await tap(page, [PROFESSOR]);
  check('scenes: he stirs in his sleep at a tap', await comes(page, '.night-title.stirs'));
  await shoot(page, 'scene-stir');
  await wait(STIR);
  check('scenes: he sleeps on', (await count(page, '.night-title.stirs')) === 0);
  check('scenes: a tap at night wakes nobody', (await isNight(page)) && (await sessionKind(page)) === 'asleep');
};

const watchTheWakeUp = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, READY_TO_WAKE);
  check('scenes: the dawn shows in the window', await shows(page, '.window-sky[data-sky="dawn"]:not(.away)'));
  await tap(page, [EMPTY_WALL]);
  check('scenes: a tap next to the bed wakes him too', await comes(page, '.workshop-wake-up .professor-body'));
  check('scenes: the lamps go on', await comes(page, '.workshop-wake-up .lamp-light:not(.off)'));
  check('scenes: he takes off his night cap', await comes(page, '.workshop .professor:not(:has(.night-cap))'));
  check('scenes: her tap opens the Castle again', await shows(page, '.workshop .door'));
};

export const sceneChecks = async (page: Page, url: string): Promise<void> => {
  await finishFirstLevels(page);
  await openTheLastLevel(page, url);
  await watchTheSunset(page);
  await watchTheGoodbye(page);
  await tapAtNight(page, url);
  await watchTheWakeUp(page, url);
};

export const sceneUprightChecks = async (page: Page, url: string): Promise<void> => {
  await page.setViewport(UPRIGHT);
  await finishFirstLevels(page);
  await startWith(page, url, READY_TO_WAKE);
  await shows(page, '.night-title.ready');
  await shoot(page, 'upright-dawn');
  await tap(page, [PROFESSOR]);
  check('scenes upright: her tap wakes the professor', await comes(page, '.workshop-wake-up'));
  check('scenes upright: the doors come back', await shows(page, '.workshop .door'));
};
