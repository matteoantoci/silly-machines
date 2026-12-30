import { setTimeout as wait } from 'node:timers/promises';
import { GO } from '../src/model/stage.ts';
import { check, reaches, read, shoot, tap } from './smoke-page.ts';
import { CASTLE_11, EMPTY_WALL, gapAt, IN_THE_SIDE_ZONE, plateAt, tapsFor, WIN } from './smoke-points.ts';
import type { AudioRecord } from './smoke-audio.ts';
import type { Page } from 'puppeteer-core';

const THE_SNEEZE = 10_000;

export const menuChecks = async (page: Page, audio: AudioRecord): Promise<void> => {
  check('the level opens', await reaches(page, 'build'));
  await shoot(page, 'level');
  await tap(page, [IN_THE_SIDE_ZONE]);
  check('a touch at the side of the screen does nothing', (await read(page, 'phase')) === 'build');
  await tap(page, [gapAt(CASTLE_11, 0)]);
  check('a tap on a gap opens its menu', (await read(page, 'menu')) === '0');
  await wait(400);
  await shoot(page, 'menu');
  await tap(page, [IN_THE_SIDE_ZONE]);
  check('a touch at the side of the screen leaves the menu open', (await read(page, 'menu')) === '0');
  await tap(page, [EMPTY_WALL]);
  check('a tap outside closes the menu', (await read(page, 'menu')) === '');
  check('the closed menu placed no part', (await read(page, 'placement')) === '- - -');
  check('the first tap starts the sound', audio.contexts().endsWith('running'), audio.contexts());
};

export const wrongPartChecks = async (page: Page, audio: AudioRecord): Promise<void> => {
  await tap(page, tapsFor(CASTLE_11, ['cushion', 'fan']));
  check('two taps place a part', (await read(page, 'placement')) === 'cushion fan -');
  audio.reset();
  await tap(page, [GO]);
  check('go starts with an empty gap', (await read(page, 'phase')) === 'run');
  check('a failed run goes back to its start', await reaches(page, 'build'));
  check('the stop is the gap with the wrong part', (await read(page, 'stop')) === '1');
  check('the parts stay after a failed run', (await read(page, 'placement')) === 'cushion fan -');
  check('the run plays its sounds', audio.sources() > 3, `${audio.sources()} sources`);
  await shoot(page, 'stop');
};

export const rightPartChecks = async (page: Page): Promise<void> => {
  await tap(page, [
    gapAt(CASTLE_11, 1),
    plateAt(CASTLE_11, 1, 'cheese'),
    gapAt(CASTLE_11, 2),
    plateAt(CASTLE_11, 2, 'fan'),
  ]);
  check('two taps change a part', (await read(page, 'placement')) === WIN);
};

export const endingChecks = async (page: Page): Promise<void> => {
  await tap(page, [GO]);
  await wait(THE_SNEEZE);
  await shoot(page, 'ending');
  check('the correct machine wins', await reaches(page, 'ended'));
  await shoot(page, 'ended');
  await tap(page, [GO]);
  check('go plays the same machine again', (await reaches(page, 'run')) && (await read(page, 'stop')) === '');
};
