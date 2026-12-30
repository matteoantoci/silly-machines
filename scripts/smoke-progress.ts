import { setTimeout as wait } from 'node:timers/promises';
import { LEVELS_PER_PAGE } from '../src/model/level.ts';
import { LEVELS } from '../src/model/levels/index.ts';
import { storedProgress } from '../src/model/progress.ts';
import { GO } from '../src/model/stage.ts';
import { PROGRESS_KEY } from '../src/shell/progress.ts';
import { check, comes, count, finishedLook, LONGEST_POP, reaches, read, shoot, shows, tap } from './smoke-page.ts';
import {
  ARROW,
  BACK,
  CASTLE_11,
  CASTLE_DOOR,
  castleLevel,
  EMPTY_WALL,
  gapAt,
  numberAt,
  plateAt,
  tapsFor,
  WIN,
} from './smoke-points.ts';
import type { Point, Placement } from '../src/model/level.ts';
import type { Page } from 'puppeteer-core';

const FINISHED_FACE = '.number.finished .face';
const BLINKING_FACE = `${FINISHED_FACE} .lid:not([style*="scaleY(0)"])`;
const DOOR_OVER_LEVEL_3: Point = { x: 380, y: 180 };

const playLevel = async (page: Page, number: number, placement: Placement): Promise<void> => {
  await tap(page, [numberAt(number)]);
  await shows(page, '.level[data-phase]');
  await reaches(page, 'opening');
  await tap(page, [EMPTY_WALL]);
  await reaches(page, 'build');
  await tap(page, tapsFor(castleLevel(number), placement));
  check(`Castle ${number} starts its machine by itself`, await reaches(page, 'run'));
};

const winCastle1 = async (page: Page): Promise<void> => {
  await playLevel(page, 1, ['cushion']);
  check('Castle 1 is won with its cushion', await reaches(page, 'ended'));
  await shows(page, '.arrow.onward');
  await shoot(page, 'castle-1');
  await tap(page, [ARROW]);
  check('the first ending gives the first window', await shows(page, finishedLook(1, '.new')));
  check('the next level opens and pulses', await shows(page, '.number.open.next[data-number="2"]'));
};

const winCastle2 = async (page: Page): Promise<void> => {
  await playLevel(page, 2, ['boot']);
  check('Castle 2 is won with its boot', await reaches(page, 'ended'));
  await shows(page, '.arrow.onward');
  await shoot(page, 'castle-2');
  await tap(page, [ARROW]);
  check('Castle 3 opens after Castle 2', await shows(page, '.number.open.next[data-number="3"]'));
  await wait(LONGEST_POP);
  await shoot(page, 'two-windows');
};

const tapTheDoorTwice = async (page: Page): Promise<void> => {
  await tap(page, [BACK]);
  await shows(page, '.workshop');
  await wait(LONGEST_POP);
  await tap(page, [DOOR_OVER_LEVEL_3, DOOR_OVER_LEVEL_3]);
  await wait(LONGEST_POP);
  check('a double tap on a door opens no level', (await count(page, '.place')) === 1);
  await tap(page, [BACK]);
  await shows(page, '.workshop');
};

export const finishLevels = async (page: Page, last: number): Promise<void> => {
  const finished = LEVELS.slice(0, last).map(({ id }) => id);
  const seenParts = LEVELS.flatMap(({ menu }) => menu);
  await page.evaluateOnNewDocument(
    (key, record) => {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, record);
      }
    },
    PROGRESS_KEY,
    JSON.stringify(storedProgress({ finished, placements: {}, seenParts: [...new Set(seenParts)] }))
  );
};

export const openCastle = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
};

export const openCastle11 = async (page: Page): Promise<void> => {
  await openCastle(page);
  await tap(page, [numberAt(11)]);
  await shows(page, '.level[data-phase]');
};

const workshopChecks = async (page: Page): Promise<void> => {
  check('the game opens in the workshop', await shows(page, '.workshop .sign'));
  check('only the door of the Castle shows', (await count(page, '.door')) === 1);
  check('the dragon looks out of the door', await comes(page, '.door .dweller'));
  await shoot(page, 'workshop');
  await tap(page, [CASTLE_DOOR]);
  check('the door opens the Castle', await shows(page, '.place[data-place="castle"]'));
  check('the place shows 12 levels', (await count(page, '.number')) === LEVELS_PER_PAGE);
  check('a new player sees no second page', (await count(page, '.page-arrow')) === 0);
  check('the first level pulses', await shows(page, '.number.open.next[data-number="1"]'));
  check('the other levels are locked', (await count(page, '.number.locked')) === LEVELS_PER_PAGE - 1);
  await shoot(page, 'place');
  await tap(page, [numberAt(4)]);
  check('a locked level does nothing', (await count(page, '.place')) === 1 && (await count(page, '.level')) === 0);
  await tap(page, [BACK]);
  check('the way back goes to the workshop', await shows(page, '.workshop'));
};

export const firstLevelChecks = async (page: Page, url: string): Promise<void> => {
  await page.goto(url, { waitUntil: 'networkidle2' });
  await workshopChecks(page);
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  await winCastle1(page);
  await winCastle2(page);
  await tapTheDoorTwice(page);
};

export const almostFinishedChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, LEVELS_PER_PAGE - 1);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await shows(page, '.workshop');
  check('a door with an open level has no crown', (await count(page, '.crown')) === 0);
};

export const finishedChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, LEVELS_PER_PAGE);
  await page.goto(url, { waitUntil: 'networkidle2' });
  check('a door with 12 finished levels has a crown', await shows(page, '.door[data-place="castle"] .crown'));
  await wait(2 * LONGEST_POP);
  await shoot(page, 'crown');
};

const playAgain = async (page: Page): Promise<void> => {
  await tap(page, [numberAt(11)]);
  await shows(page, '.arrow.back');
  await tap(page, [BACK]);
  check('the way back works in the opening scene', await shows(page, '.place'));
  await tap(page, [numberAt(11)]);
  await shows(page, '.level[data-phase]');
  await reaches(page, 'build');
  check('a finished level opens again with its parts', (await read(page, 'placement')) === WIN);
  check('the arrow waits for the ending', (await count(page, '.arrow.onward')) === 0);
  await tap(page, [GO]);
  check('a finished level can be won again', await reaches(page, 'ended'));
  check('an arrow shows after the ending', await shows(page, '.arrow.onward'));
  await wait(LONGEST_POP);
  await shoot(page, 'arrow');
  await tap(page, [ARROW]);
  check('the arrow goes to the place', await shows(page, '.number.finished[data-number="11"]'));
  check('an old window does not appear again', (await count(page, '.number.new')) === 0);
};

const reloadInALevel = async (page: Page): Promise<void> => {
  await tap(page, [numberAt(11)]);
  await shows(page, '.level[data-phase]');
  await reaches(page, 'build');
  await tap(page, [gapAt(CASTLE_11, 0), plateAt(CASTLE_11, 0, 'fan')]);
  const placement = await read(page, 'placement');
  await page.reload({ waitUntil: 'networkidle2' });
  check('a reload opens the workshop', await shows(page, '.workshop'));
  await openCastle11(page);
  check('a reload in a level keeps the parts', placement !== WIN && (await read(page, 'placement')) === placement);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  check(
    'every storage key has the name of the game',
    keys.length > 0 && keys.every((key) => key.startsWith('silly-machines:')),
    keys.join(' ')
  );
  await tap(page, [BACK]);
  check('a reload keeps the finished level', await shows(page, '.number.finished[data-number="11"]'));
};

export const progressChecks = async (page: Page): Promise<void> => {
  check('the machine runs', (await read(page, 'phase')) === 'run');
  await tap(page, [BACK]);
  check('the way back works during a run', await shows(page, '.place'));
  check('the new window appears', (await count(page, finishedLook(11, '.new'))) === 1);
  await wait(LONGEST_POP);
  await shoot(page, 'new-window');
  check(
    'each finished face that has no window yet can blink',
    (await count(page, FINISHED_FACE)) === 0 || (await comes(page, BLINKING_FACE))
  );
  await playAgain(page);
  await reloadInALevel(page);
};
