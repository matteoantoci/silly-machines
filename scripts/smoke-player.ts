import { nameOf } from '../src/model/level.ts';
import { GO } from '../src/model/stage.ts';
import { comes, holdOn, leaves, reaches, read, shows, tap, tapOn, textOf } from './smoke-page.ts';
import { CASTLE_DOOR, castleLevel, EMPTY_WALL, solutionOf, tapsFor } from './smoke-points.ts';
import { NEARLY_USED, startWith } from './smoke-storage.ts';
import type { Page } from 'puppeteer-core';

const HOLD_FOR_THE_CHECK = 3300;
const HOLD_FOR_THE_RESET = 8400;

const isOn = async (page: Page, selector: string): Promise<boolean> => (await page.$(selector)) !== null;

const levelOf = (number: number): string => `.level[data-level="castle-${number}"]`;

export const openGame = async (page: Page, url: string): Promise<boolean> => {
  await page.goto(url, { waitUntil: 'networkidle2' });
  return shows(page, '.workshop .sign');
};

export const openCastle = async (page: Page): Promise<boolean> => {
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  return shows(page, '.place[data-place="castle"]');
};

export const tapNumber = async (page: Page, number: number): Promise<void> =>
  tapOn(page, `.number[data-number="${number}"]`);

export const openLevel = async (page: Page, number: number): Promise<boolean> => {
  await comes(page, '.workshop, .place');
  await ((await isOn(page, '.workshop')) ? openCastle(page) : shows(page, '.place'));
  await tapNumber(page, number);
  return shows(page, levelOf(number));
};

export const skipOpening = async (page: Page): Promise<boolean> => {
  await comes(page, '.level:is([data-phase="opening"], [data-phase="build"])');
  if ((await read(page, 'phase')) === 'opening') {
    await tap(page, [EMPTY_WALL]);
  }
  return reaches(page, 'build');
};

export const placeParts = async (page: Page, number: number): Promise<boolean> => {
  const level = castleLevel(number);
  const parts = solutionOf(level);
  await tap(page, tapsFor(level, parts));
  return shows(page, `.level[data-placement="${nameOf(parts)}"]`);
};

export const runMachine = async (page: Page, number: number): Promise<boolean> => {
  const startsByItself = castleLevel(number).lesson !== undefined;
  await tap(page, startsByItself ? [] : [GO]);
  const isEnded = (await reaches(page, 'ended')) && (await shows(page, '.arrow.onward'));
  return isEnded && isOn(page, levelOf(number));
};

export const winLevel = async (page: Page, number: number): Promise<boolean> => {
  await skipOpening(page);
  await placeParts(page, number);
  return runMachine(page, number);
};

export const takeArrow = async (page: Page): Promise<void> => tapOn(page, '.arrow.onward');

export const goBack = async (page: Page): Promise<void> => tapOn(page, '.arrow.back');

export const goHome = async (page: Page): Promise<boolean> => {
  if (await isOn(page, '.level')) {
    await goBack(page);
    await shows(page, '.place');
  }
  await goBack(page);
  return shows(page, '.workshop');
};

export const startLastLevel = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, NEARLY_USED);
  await openCastle(page);
  await shows(page, '.place [data-sun="sunset"]');
  await tapNumber(page, 11);
};

export const openLastLevel = async (page: Page, url: string): Promise<boolean> => {
  await startLastLevel(page, url);
  return shows(page, '.level[data-last="true"]');
};

export const isNight = async (page: Page): Promise<boolean> =>
  (await shows(page, '.night-title')) && !(await isOn(page, '.door'));

export const openParentCheck = async (page: Page): Promise<boolean> => {
  await shows(page, '.workshop, .night-title');
  await holdOn(page, '.hold-pad', HOLD_FOR_THE_CHECK);
  return shows(page, '.parent-check');
};

export const answerParentCheck = async (page: Page, mistake = 0): Promise<void> => {
  const [left = 0, right = 0] = ((await textOf(page, '.parent-problem')).match(/\d+/gu) ?? []).map(Number);
  const [first = '', second = ''] = String(left * right + mistake);
  await tapOn(page, `[data-key="${first}"]`);
  if (second !== '') {
    await tapOn(page, `[data-key="${second}"]`);
  }
  await tapOn(page, '[data-key="ok"]');
};

export const openParentArea = async (page: Page): Promise<boolean> => {
  await openParentCheck(page);
  await answerParentCheck(page);
  return shows(page, '.parent-area');
};

export const closeParentArea = async (page: Page): Promise<void> => {
  await tapOn(page, '.parent-done');
  await leaves(page, '.parent-area');
};

export const openAnyLevel = async (page: Page, number: number): Promise<boolean> => {
  await tapOn(page, `.any-level [data-level="castle-${number}"]`);
  return shows(page, levelOf(number));
};

export const resetProgress = async (page: Page): Promise<void> => holdOn(page, '.parent-reset', HOLD_FOR_THE_RESET);
