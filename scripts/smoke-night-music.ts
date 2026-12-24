import { setTimeout as wait } from 'node:timers/promises';
import { BREATH_SECONDS } from '../src/ui/night/breath.ts';
import { SNORES } from '../src/ui/night/snores.ts';
import { heardIn, hears, recordLoops } from './smoke-loops.ts';
import { changeVisibility } from './smoke-music.ts';
import { check, shows, tap, tapOn } from './smoke-page.ts';
import { openParentArea } from './smoke-parent.ts';
import { BACK, CASTLE_DOOR, numberAt, PROFESSOR_IN_BED } from './smoke-points.ts';
import { finishLevels } from './smoke-progress.ts';
import { NEARLY_USED, READY_TO_WAKE, startWith } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

const FAR_FROM_THE_BED = { x: 825, y: 200 } as const;
const BREATH = BREATH_SECONDS * 1000;

const sayGoodbye = async (page: Page, url: string): Promise<number> => {
  await startWith(page, url, NEARLY_USED);
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  check('night music: the last level has the loop of its place', await hears(page, ({ loops }) => loops !== ''));
  await tap(page, [numberAt(11)]);
  await shows(page, '.level[data-last="true"]');
  await tap(page, [BACK]);
  check('night music: the goodbye starts', await shows(page, '.workshop-goodbye'));
  check('night music: the loop fades out in the goodbye', await hears(page, ({ loops }) => loops === ''));
  const { starts } = await heardIn(page);
  await shows(page, '.night-title');
  return starts;
};

const snoresUntilSilence = async (page: Page, sounds: number): Promise<void> => {
  await hears(page, (heard) => heard.sounds >= sounds + SNORES, SNORES * BREATH + BREATH);
  await wait(BREATH + 500);
};

const listenAtNight = async (page: Page, url: string): Promise<void> => {
  const starts = await sayGoodbye(page, url);
  const { sounds: before } = await heardIn(page);
  await snoresUntilSilence(page, before);
  const asleep = await heardIn(page);
  const snores = asleep.sounds - before;
  check(
    'night music: he snores a few times, then he is silent',
    snores >= SNORES - 1 && snores <= SNORES && asleep.playing === 0
  );
  await tap(page, [PROFESSOR_IN_BED]);
  await snoresUntilSilence(page, asleep.sounds);
  const tapped = await heardIn(page);
  const count = tapped.sounds - asleep.sounds;
  check('night music: a tap makes him snore a few times again', count === SNORES, `${count}`);
  check('night music: no loop plays at night', tapped.starts === starts);
};

const snoreOnce = async (page: Page): Promise<boolean> => {
  await tap(page, [PROFESSOR_IN_BED]);
  return hears(page, ({ playing }) => playing === 1);
};

const staysSilent = async (page: Page): Promise<boolean> => {
  const isSilent = await hears(page, ({ playing }) => playing === 0, 500);
  const { sounds } = await heardIn(page);
  await wait(BREATH + 500);
  return isSilent && (await heardIn(page)).sounds === sounds;
};

const stopTheSnore = async (page: Page): Promise<void> => {
  check('night music: he snores before the parent area', await snoreOnce(page));
  await openParentArea(page);
  check('night music: the snore stops in the parent area', await staysSilent(page));
  await tapOn(page, '.parent-done');
  await shows(page, '.night-title');
  check('night music: he snores before the background', await snoreOnce(page));
  await changeVisibility(page, 'hidden');
  await changeVisibility(page, 'visible');
  await tap(page, [FAR_FROM_THE_BED]);
  const { sounds } = await heardIn(page);
  await wait(BREATH + 500);
  const { sounds: later } = await heardIn(page);
  check('night music: no snore follows the background', later === sounds, `${sounds}, then ${later}`);
};

const wakeUp = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, READY_TO_WAKE);
  await shows(page, '.night-title.ready');
  await tap(page, [PROFESSOR_IN_BED]);
  check('night music: the wake-up starts one loop', await hears(page, ({ loops }) => /^\d+$/u.test(loops)));
};

export const nightMusicChecks = async (page: Page, url: string): Promise<void> => {
  await recordLoops(page);
  await finishLevels(page, 10);
  await listenAtNight(page, url);
  await stopTheSnore(page);
  await wakeUp(page, url);
};
