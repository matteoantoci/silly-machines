import { setTimeout as wait } from 'node:timers/promises';
import { goChecks, openingChecks, stopChecks } from './smoke-hints.ts';
import { check, reaches, read, shoot, tap, type Point } from './smoke-page.ts';
import type { AudioRecord } from './smoke-audio.ts';
import type { Page } from 'puppeteer-core';

const GO: Point = { x: 98, y: 308 };
const GO_IN_THE_SIDE_ZONE: Point = { x: 43, y: 308 };
const BESIDE_THE_MENU: Point = { x: 700, y: 30 };
const GAPS = { first: { x: 208, y: 206 }, second: { x: 424, y: 202 }, third: { x: 560, y: 304 } } as const;
const PLATES = {
  first: { cushion: { x: 316, y: 297 } },
  second: { cheese: { x: 316, y: 293 }, fan: { x: 424, y: 293 } },
  third: { fan: { x: 560, y: 206 } },
} as const;
const THE_SNEEZE = 10_000;

const useMenu = async (page: Page): Promise<void> => {
  await tap(page, [GO_IN_THE_SIDE_ZONE]);
  check('a touch at the side of the screen does nothing', (await read(page, 'phase')) === 'build');
  await tap(page, [GAPS.first]);
  check('a tap on a gap opens its menu', (await read(page, 'menu')) === '0');
  await wait(400);
  await shoot(page, 'menu');
  await tap(page, [GO_IN_THE_SIDE_ZONE]);
  check('a touch at the side of the screen leaves the menu open', (await read(page, 'menu')) === '0');
  await tap(page, [BESIDE_THE_MENU]);
  check('a tap outside closes the menu', (await read(page, 'menu')) === '');
  check('the closed menu placed no part', (await read(page, 'placement')) === '- - -');
};

const playWrongPart = async (page: Page, audio: AudioRecord): Promise<void> => {
  await tap(page, [GAPS.first, PLATES.first.cushion, GAPS.second, PLATES.second.fan]);
  check('two taps place a part', (await read(page, 'placement')) === 'cushion fan -');
  audio.reset();
  await tap(page, [GO]);
  check('go starts with an empty gap', (await read(page, 'phase')) === 'run');
  check('a failed run goes back to its start', await reaches(page, 'build'));
  check('the stop is the gap with the wrong part', (await read(page, 'stop')) === '1');
  check('the parts stay after a failed run', (await read(page, 'placement')) === 'cushion fan -');
  check('the run plays its sounds', audio.sources() > 3, `${audio.sources()} sources`);
  await shoot(page, 'stop');
  await stopChecks(page);
};

const win = async (page: Page): Promise<void> => {
  await tap(page, [GAPS.second, PLATES.second.cheese, GAPS.third, PLATES.third.fan]);
  check('two taps change a part', (await read(page, 'placement')) === 'cushion cheese fan');
  await goChecks(page);
  await tap(page, [GO]);
  await wait(THE_SNEEZE);
  await shoot(page, 'ending');
  check('the correct machine wins', await reaches(page, 'ended'));
  await shoot(page, 'ended');
  await tap(page, [GO]);
  check('go plays the same machine again', (await reaches(page, 'run')) && (await read(page, 'stop')) === '');
};

export const winCastle3 = async (page: Page): Promise<boolean> => {
  await reaches(page, 'build');
  await tap(page, [GAPS.first, PLATES.first.cushion, GAPS.second, PLATES.second.cheese, GAPS.third, PLATES.third.fan]);
  await tap(page, [GO]);
  return reaches(page, 'ended');
};

export const levelChecks = async (page: Page, audio: AudioRecord): Promise<void> => {
  await openingChecks(page);
  check('the level opens', await reaches(page, 'build'));
  await shoot(page, 'level');
  await useMenu(page);
  check('the first tap starts the sound', audio.contexts().endsWith('running'), audio.contexts());
  await playWrongPart(page, audio);
  await win(page);
};
