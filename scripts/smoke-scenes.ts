import { setTimeout as wait } from 'node:timers/promises';
import { isNight } from './smoke-last-level.ts';
import { check, comes, count, shoot, shows, tap, UPRIGHT } from './smoke-page.ts';
import { BACK, CASTLE_DOOR, numberAt, PROFESSOR_IN_BED } from './smoke-points.ts';
import { finishLevels } from './smoke-progress.ts';
import { ASLEEP_FOR_AN_HOUR, NEARLY_USED, READY_TO_WAKE, sessionKind, startWith } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

const NEXT_TO_THE_BED = { x: 620, y: 250 } as const;
const STIR = 1700;

const digits = async (page: Page): Promise<string> =>
  page.$eval('.screen', ({ textContent }) => textContent.replaceAll(/\D/gu, ''));

const clipIn = (scene: string, clip: string): string => `${scene} .professor-clip[data-clip="${clip}"]`;

const isSeen = async (page: Page, selector: string): Promise<boolean> =>
  page.$eval(selector, (element) => getComputedStyle(element).visibility === 'visible');

export const openTheLastLevel = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place [data-sun="sunset"]');
  await tap(page, [numberAt(11)]);
};

const markTheRoom = async (page: Page): Promise<void> =>
  page.$eval('.layer.room', (room) => {
    room.setAttribute('data-marked', '');
  });

const isTheMarkedRoom = async (page: Page, scene: string): Promise<boolean> =>
  (await count(page, `${scene} .layer.room[data-marked]`)) === 1;

const watchTheSunset = async (page: Page): Promise<void> => {
  check(
    'scenes: the professor stands in the sunset',
    await comes(page, '.last-level-cue .professor .lids-and-mouth g')
  );
  check('scenes: the sunset shows no number', (await digits(page)) === '');
  await tap(page, [NEXT_TO_THE_BED]);
  check('scenes: a tap does not skip the sunset', (await count(page, '.last-level-cue')) === 1);
  await shoot(page, 'scene-sunset');
  await shows(page, '.level[data-last="true"]');
};

const watchTheGoodbye = async (page: Page): Promise<void> => {
  await tap(page, [BACK]);
  await comes(page, '.workshop-goodbye');
  await markTheRoom(page);
  check('scenes: he yawns and puts on his night cap', await comes(page, clipIn('.workshop-goodbye', 'yawn')));
  check('scenes: the bed of the room shows in the yawn', await isSeen(page, '.workshop-goodbye .bed'));
  check('scenes: the goodbye shows no number', (await digits(page)) === '');
  check('scenes: he goes to bed', await comes(page, clipIn('.workshop-goodbye', 'to-bed')));
  check('scenes: only the bed of the clip shows', !(await isSeen(page, '.workshop-goodbye .bed')));
  check('scenes: the lamps are still on', (await count(page, '.lamp-light.off')) === 0);
  await tap(page, [CASTLE_DOOR, PROFESSOR_IN_BED]);
  check('scenes: the lamps go off after it', await comes(page, '.workshop-goodbye .lamp-light.off'));
  check(
    'scenes: he sleeps under the blanket of the room',
    (await isSeen(page, '.workshop-goodbye .blanket')) && (await isSeen(page, '.workshop-goodbye .bed'))
  );
  await shoot(page, 'scene-goodbye');
  check('scenes: the night follows', await isNight(page));
  check(
    'scenes: the room stays on the screen from the goodbye to the night',
    await isTheMarkedRoom(page, '.night-title')
  );
};

const tapAtNight = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, ASLEEP_FOR_AN_HOUR);
  await isNight(page);
  await tap(page, [PROFESSOR_IN_BED]);
  check('scenes: he stirs in his sleep at a tap', await comes(page, '.night-title.stirs'));
  await shoot(page, 'scene-stir');
  await wait(STIR);
  check('scenes: he sleeps on', (await count(page, '.night-title.stirs')) === 0);
  check('scenes: a tap at night wakes nobody', (await isNight(page)) && (await sessionKind(page)) === 'asleep');
};

const watchTheWakeUp = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, READY_TO_WAKE);
  check('scenes: the dawn shows in the window', await shows(page, '.window-sky[data-sky="dawn"]:not(.away)'));
  await markTheRoom(page);
  await tap(page, [NEXT_TO_THE_BED]);
  check('scenes: a tap next to the bed wakes him too', await comes(page, clipIn('.workshop-wake-up', 'wake-up')));
  check(
    'scenes: only the bed of the clip shows in the wake-up',
    !(await isSeen(page, '.workshop-wake-up .bed')) && !(await isSeen(page, '.workshop-wake-up .blanket'))
  );
  check('scenes: the lamps go on', await comes(page, '.workshop-wake-up .lamp-light:not(.off)'));
  check('scenes: her tap opens the Castle again', await shows(page, '.workshop .door'));
  check(
    'scenes: the room stays on the screen from the night to the workshop',
    await isTheMarkedRoom(page, '.workshop')
  );
};

export const sceneChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await openTheLastLevel(page, url);
  await watchTheSunset(page);
  await watchTheGoodbye(page);
  await tapAtNight(page, url);
  await watchTheWakeUp(page, url);
};

export const sceneUprightChecks = async (page: Page, url: string): Promise<void> => {
  await page.setViewport(UPRIGHT);
  await finishLevels(page, 10);
  await startWith(page, url, READY_TO_WAKE);
  await shows(page, '.night-title.ready');
  await shoot(page, 'upright-dawn');
  await tap(page, [PROFESSOR_IN_BED]);
  check('scenes upright: her tap wakes the professor', await comes(page, '.workshop-wake-up'));
  check('scenes upright: the doors come back', await shows(page, '.workshop .door'));
};
