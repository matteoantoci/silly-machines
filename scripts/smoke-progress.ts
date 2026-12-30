import { setTimeout as wait } from 'node:timers/promises';
import { LEVELS_PER_PAGE } from '../src/model/level.ts';
import { GO } from '../src/model/stage.ts';
import { check, comes, count, finishedLook, LONGEST_POP, reaches, read, shoot, shows, tap } from './smoke-page.ts';
import {
  goBack,
  goHome,
  openCastle,
  openGame,
  openLevel,
  placeParts,
  runMachine,
  skipOpening,
  takeArrow,
  tapNumber,
} from './smoke-player.ts';
import { CASTLE_11, gapAt, plateAt, WIN } from './smoke-points.ts';
import { finishLevels } from './smoke-storage.ts';
import type { Point } from '../src/model/level.ts';
import type { Page } from 'puppeteer-core';

const FINISHED_FACE = '.number.finished .face';
const BLINKING_FACE = `${FINISHED_FACE} .lid:not([style*="scaleY(0)"])`;
const DOOR_OVER_LEVEL_3: Point = { x: 380, y: 180 };

const winLesson = async (page: Page, number: number, part: string): Promise<void> => {
  await openLevel(page, number);
  await skipOpening(page);
  await placeParts(page, number);
  check(`Castle ${number} starts its machine by itself`, await reaches(page, 'run'));
  check(`Castle ${number} is won with its ${part}`, await runMachine(page, number));
  await shoot(page, `castle-${number}`);
  await takeArrow(page);
};

const winTheFirstLevels = async (page: Page): Promise<void> => {
  await winLesson(page, 1, 'cushion');
  check('the first ending gives the first window', await shows(page, finishedLook(1, '.new')));
  check('the next level opens and pulses', await shows(page, '.number.open.next[data-number="2"]'));
  await winLesson(page, 2, 'boot');
  check('Castle 3 opens after Castle 2', await shows(page, '.number.open.next[data-number="3"]'));
  await wait(LONGEST_POP);
  await shoot(page, 'two-windows');
};

const tapTheDoorTwice = async (page: Page): Promise<void> => {
  await goHome(page);
  await wait(LONGEST_POP);
  await tap(page, [DOOR_OVER_LEVEL_3, DOOR_OVER_LEVEL_3]);
  await wait(LONGEST_POP);
  check('a double tap on a door opens no level', (await count(page, '.place')) === 1);
  await goHome(page);
};

const workshopChecks = async (page: Page, url: string): Promise<void> => {
  check('the game opens in the workshop', await openGame(page, url));
  check('only the door of the Castle shows', (await count(page, '.door')) === 1);
  check('the dragon looks out of the door', await comes(page, '.door .dweller'));
  await shoot(page, 'workshop');
  check('the door opens the Castle', await openCastle(page));
  check('the place shows 12 levels', (await count(page, '.number')) === LEVELS_PER_PAGE);
  check('a new player sees no second page', (await count(page, '.page-arrow')) === 0);
  check('the first level pulses', await shows(page, '.number.open.next[data-number="1"]'));
  check('the other levels are locked', (await count(page, '.number.locked')) === LEVELS_PER_PAGE - 1);
  await shoot(page, 'place');
  await tapNumber(page, 4);
  check('a locked level does nothing', (await count(page, '.place')) === 1 && (await count(page, '.level')) === 0);
  check('the way back goes to the workshop', await goHome(page));
};

export const firstLevelChecks = async (page: Page, url: string): Promise<void> => {
  await workshopChecks(page, url);
  await winTheFirstLevels(page);
  await tapTheDoorTwice(page);
};

export const almostFinishedChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, LEVELS_PER_PAGE - 1);
  await openGame(page, url);
  check('a door with an open level has no crown', (await count(page, '.crown')) === 0);
};

export const finishedChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, LEVELS_PER_PAGE);
  await openGame(page, url);
  check('a door with 12 finished levels has a crown', await shows(page, '.door[data-place="castle"] .crown'));
  await wait(2 * LONGEST_POP);
  await shoot(page, 'crown');
};

const playAgain = async (page: Page): Promise<void> => {
  await openLevel(page, 11);
  await goBack(page);
  check('the way back works in the opening scene', await shows(page, '.place'));
  await openLevel(page, 11);
  await skipOpening(page);
  check('a finished level opens again with its parts', (await read(page, 'placement')) === WIN);
  check('the arrow waits for the ending', (await count(page, '.arrow.onward')) === 0);
  await tap(page, [GO]);
  check('a finished level can be won again', await reaches(page, 'ended'));
  check('an arrow shows after the ending', await shows(page, '.arrow.onward'));
  await wait(LONGEST_POP);
  await shoot(page, 'arrow');
  await takeArrow(page);
  check('the arrow goes to the place', await shows(page, '.number.finished[data-number="11"]'));
  check('an old window does not appear again', (await count(page, '.number.new')) === 0);
};

const reloadInALevel = async (page: Page): Promise<void> => {
  await openLevel(page, 11);
  await skipOpening(page);
  await tap(page, [gapAt(CASTLE_11, 0), plateAt(CASTLE_11, 0, 'fan')]);
  const placement = await read(page, 'placement');
  await page.reload({ waitUntil: 'networkidle2' });
  check('a reload opens the workshop', await shows(page, '.workshop'));
  await openLevel(page, 11);
  check('a reload in a level keeps the parts', placement !== WIN && (await read(page, 'placement')) === placement);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  check(
    'every storage key has the name of the game',
    keys.length > 0 && keys.every((key) => key.startsWith('silly-machines:')),
    keys.join(' ')
  );
  await goBack(page);
  check('a reload keeps the finished level', await shows(page, '.number.finished[data-number="11"]'));
};

export const progressChecks = async (page: Page): Promise<void> => {
  check('the machine runs', (await read(page, 'phase')) === 'run');
  await goBack(page);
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
