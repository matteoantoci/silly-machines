import { setTimeout as wait } from 'node:timers/promises';
import { GO } from '../src/model/stage.ts';
import { winCastle11 } from './smoke-level.ts';
import { heardIn, hears, keepsDecoded, recordLoops, type Heard } from './smoke-loops.ts';
import { check, count, reaches, shoot, shows, tap, tapOn } from './smoke-page.ts';
import { openParentArea } from './smoke-parent.ts';
import { BACK, CASTLE_DOOR, EMPTY_WALL, numberAt, SIGN } from './smoke-points.ts';
import { finishLevels, openCastle11 } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

const DECODE_TIME = 2000;

const isSilent = ({ loops }: Heard): boolean => loops === '';

const startMusic = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  await wait(DECODE_TIME);
  check('music: no loop before the first tap', isSilent(await heardIn(page)));
  await tap(page, [EMPTY_WALL]);
  check('music: the first tap starts one loop', await hears(page, ({ loops }) => /^\d+$/u.test(loops)));
};

const knockOnTheDoor = async (page: Page): Promise<void> => {
  const { sounds } = await heardIn(page);
  await tap(page, [EMPTY_WALL]);
  check('sounds: a tap beside the door makes a sound', await hears(page, (heard) => heard.sounds > sounds));
  await tap(page, [SIGN]);
  check('sounds: a tap on the sign makes a sound', await hears(page, (heard) => heard.sounds > sounds + 1));
  check('a tap beside the door opens nothing', (await count(page, '.workshop .door')) === 1);
};

const changePlaces = async (page: Page): Promise<void> => {
  const { loops: workshop } = await heardIn(page);
  await tap(page, [CASTLE_DOOR]);
  const isOther = await hears(page, ({ loops }) => /^\d+$/u.test(loops) && loops !== workshop);
  const castle = await heardIn(page);
  check('music: the Castle has its own loop', isOther, `${workshop} s, then ${castle.loops} s`);
  await shows(page, '.place');
  check('music: only the loop of the Castle is in memory', await keepsDecoded(page, 1));
  await tap(page, [numberAt(11)]);
  await shows(page, '.level[data-phase]');
  await tap(page, [BACK]);
  await shows(page, '.place');
  const { starts, loops } = await heardIn(page);
  check('music: the loop goes on in a level', starts === castle.starts && loops === castle.loops);
  await tap(page, [BACK]);
  check('music: the workshop has its loop again', await hears(page, (heard) => heard.loops === workshop));
};

export const changeVisibility = async (page: Page, state: DocumentVisibilityState): Promise<void> =>
  page.evaluate((next) => {
    Object.defineProperty(document, 'visibilityState', { configurable: true, value: next });
    document.dispatchEvent(new Event('visibilitychange'));
  }, state);

const leaveAndReturn = async (page: Page): Promise<void> => {
  await changeVisibility(page, 'hidden');
  check('music: the background is silent', await hears(page, isSilent));
  await changeVisibility(page, 'visible');
  await wait(500);
  check('music: the return waits for a tap', isSilent(await heardIn(page)));
  await tap(page, [EMPTY_WALL]);
  check('music: the next tap starts the loop again', await hears(page, ({ loops }) => /^\d+$/u.test(loops)));
};

const turn = async (page: Page, name: 'music' | 'sounds'): Promise<void> => {
  await openParentArea(page);
  await tapOn(page, `.${name}-switch`);
};

const winFromTheWorkshop = async (page: Page): Promise<{ readonly isWon: boolean; readonly sounds: number }> => {
  await tapOn(page, '.parent-done');
  const { sounds } = await heardIn(page);
  await openCastle11(page);
  const isWon = await winCastle11(page);
  const { sounds: after } = await heardIn(page);
  return { isWon, sounds: after - sounds };
};

const goHome = async (page: Page): Promise<void> => {
  await tap(page, [BACK]);
  await shows(page, '.place');
  await tap(page, [BACK]);
  await shows(page, '.workshop');
};

const switchOff = async (page: Page): Promise<void> => {
  await turn(page, 'music');
  await shoot(page, 'parent-sound');
  check('music: the switch stops the loop', await hears(page, isSilent));
  check('music off: no loop is in memory', await keepsDecoded(page, 0));
  const { starts } = await heardIn(page);
  const loud = await winFromTheWorkshop(page);
  check('music off: the sounds still play', loud.isWon && loud.sounds > 10, `${loud.sounds} sounds`);
  check('music off: no loop plays', (await heardIn(page)).starts === starts);
  await goHome(page);
  await turn(page, 'sounds');
  const silent = await winFromTheWorkshop(page);
  check('both off: a level can be won', silent.isWon);
  check(
    'both off: the game is silent',
    silent.sounds === 0 && isSilent(await heardIn(page)),
    `${silent.sounds} sounds`
  );
};

const switchOn = async (page: Page): Promise<void> => {
  await page.reload({ waitUntil: 'networkidle2' });
  await openParentArea(page);
  const states = await page.$$eval('.music-switch, .sounds-switch', (all) => all.map((each) => each.ariaChecked));
  check('both off: a new start keeps the switches', states.join(' ') === 'false false', states.join(' '));
  check('both off: a new start is silent', (await heardIn(page)).starts === 0);
  await tapOn(page, '.music-switch');
  check('music: the switch starts the loop again', await hears(page, ({ loops }) => loops !== ''));
  await winFromTheWorkshop(page);
  await tap(page, [GO]);
  check('sounds off: the machine runs with the music', await reaches(page, 'run'));
  check('sounds off: only the loop plays', (await heardIn(page)).sounds === 0 && !isSilent(await heardIn(page)));
};

const open = async (page: Page, url: string): Promise<void> => {
  await recordLoops(page);
  await finishLevels(page, 10);
  await page.goto(url, { waitUntil: 'networkidle2' });
};

export const musicChecks = async (page: Page, url: string): Promise<void> => {
  await open(page, url);
  await startMusic(page);
  await knockOnTheDoor(page);
  await changePlaces(page);
  const { most } = await heardIn(page);
  check('music: two loops never play together', most === 1, `${most}`);
  await leaveAndReturn(page);
};

export const switchChecks = async (page: Page, url: string): Promise<void> => {
  await open(page, url);
  await shows(page, '.workshop');
  await tap(page, [EMPTY_WALL]);
  check('music: a loop plays before the switch', await hears(page, ({ loops }) => loops !== ''));
  await switchOff(page);
  await switchOn(page);
};
