import { setTimeout as wait } from 'node:timers/promises';
import { check, reaches, read, shoot, shows, tap, type Point } from './smoke-page.ts';
import type { Page } from 'puppeteer-core';

const CASTLE_DOOR: Point = { x: 318, y: 230 };
const DOOR_OVER_LEVEL_3: Point = { x: 330, y: 180 };
const LEVEL_3: Point = { x: 359, y: 166 };
const LEVEL_4: Point = { x: 485, y: 166 };
const BACK: Point = { x: 70, y: 25 };
const ARROW: Point = { x: 738, y: 58 };
const GO: Point = { x: 98, y: 308 };
const FIRST_GAP: Point = { x: 208, y: 206 };
const FAN_AT_THE_FIRST_GAP: Point = { x: 208, y: 297 };
const LONGEST_POP = 1200;
const WIN = 'cushion cheese fan';

const count = async (page: Page, selector: string): Promise<number> =>
  page.$$eval(selector, (elements) => elements.length);

export const openCastle3 = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  await tap(page, [LEVEL_3]);
  await shows(page, '.level[data-phase]');
};

export const workshopChecks = async (page: Page): Promise<void> => {
  check('the game opens in the workshop', await shows(page, '.workshop .sign'));
  check('only the door of the Castle shows', (await count(page, '.door')) === 1);
  await shoot(page, 'workshop');
  await wait(LONGEST_POP);
  await tap(page, [DOOR_OVER_LEVEL_3, DOOR_OVER_LEVEL_3]);
  await wait(LONGEST_POP);
  check('a double tap on a door opens no level', (await count(page, '.place')) === 1);
  await tap(page, [BACK]);
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  check('the door opens the Castle', await shows(page, '.place[data-place="castle"]'));
  check('the place has 12 levels', (await count(page, '.number')) === 12);
  check('the first level that exists pulses', await shows(page, '.number.open.next[data-number="3"]'));
  check('the other levels are locked', (await count(page, '.number.locked')) === 11);
  await shoot(page, 'place');
  await tap(page, [LEVEL_4]);
  check('a locked level does nothing', (await count(page, '.place')) === 1 && (await count(page, '.level')) === 0);
  await tap(page, [BACK]);
  check('the way back goes to the workshop', await shows(page, '.workshop'));
};

const playAgain = async (page: Page): Promise<void> => {
  await tap(page, [LEVEL_3]);
  await shows(page, '.arrow.back');
  await tap(page, [BACK]);
  check('the way back works in the opening scene', await shows(page, '.place'));
  await tap(page, [LEVEL_3]);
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
  check('the arrow goes to the place', await shows(page, '.number.finished[data-number="3"]'));
  check('an old face does not appear again', (await count(page, '.number.new')) === 0);
};

const reloadInALevel = async (page: Page): Promise<void> => {
  await tap(page, [LEVEL_3]);
  await shows(page, '.level[data-phase]');
  await reaches(page, 'build');
  await tap(page, [FIRST_GAP, FAN_AT_THE_FIRST_GAP]);
  const placement = await read(page, 'placement');
  await page.reload({ waitUntil: 'networkidle2' });
  check('a reload opens the workshop', await shows(page, '.workshop'));
  await openCastle3(page);
  check('a reload in a level keeps the parts', placement !== WIN && (await read(page, 'placement')) === placement);
  const keys = await page.evaluate(() => Object.keys(localStorage));
  check(
    'every storage key has the name of the game',
    keys.length > 0 && keys.every((key) => key.startsWith('silly-machines:')),
    keys.join(' ')
  );
  await tap(page, [BACK]);
  check('a reload keeps the finished level', await shows(page, '.number.finished[data-number="3"]'));
};

export const progressChecks = async (page: Page): Promise<void> => {
  check('the machine runs', (await read(page, 'phase')) === 'run');
  await tap(page, [BACK]);
  check('the way back works during a run', await shows(page, '.place'));
  check('the new face appears', (await count(page, '.number.new.finished[data-number="3"] .face')) === 1);
  await wait(LONGEST_POP);
  await shoot(page, 'new-face');
  await playAgain(page);
  await reloadInALevel(page);
};
