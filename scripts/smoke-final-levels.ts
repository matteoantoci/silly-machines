import { setTimeout as wait } from 'node:timers/promises';
import { check, finishedLook, LONGEST_POP, shoot, shows, tap } from './smoke-page.ts';
import { openGame, openLevel, placeParts, runMachine, skipOpening, takeArrow } from './smoke-player.ts';
import { castleLevel, EMPTY_WALL, gapAt } from './smoke-points.ts';
import { finishLevels } from './smoke-storage.ts';
import type { Point } from '../src/model/level.ts';
import type { Page } from 'puppeteer-core';

const MENU_POP = 400;

const LAST_LEVELS = [
  { number: 9, name: 'the king gets his bath' },
  { number: 10, name: 'the ghost gets its teddy bear' },
  { number: 11, name: 'the dragon gets its tissues' },
  { number: 12, name: 'the knight gets his sandwich' },
] as const;

type LastLevel = (typeof LAST_LEVELS)[number];

const shootMenus = async (page: Page, number: number, [gap, ...others]: readonly Point[]): Promise<void> => {
  if (!gap) {
    return;
  }
  await tap(page, [gap]);
  await wait(MENU_POP);
  await shoot(page, `castle-${number}-menu-${others.length}`);
  await tap(page, [EMPTY_WALL]);
  await shootMenus(page, number, others);
};

const winLevel = async (page: Page, { number, name }: LastLevel): Promise<void> => {
  const level = castleLevel(number);
  await openLevel(page, number);
  await wait(LONGEST_POP);
  await shoot(page, `castle-${number}-opening`);
  await skipOpening(page);
  await shoot(page, `castle-${number}-level`);
  await shootMenus(
    page,
    number,
    level.gaps.map((_, index) => gapAt(level, index))
  );
  check(`Castle ${number}: taps on the plates place the parts`, await placeParts(page, number));
  check(`Castle ${number}: ${name}`, await runMachine(page, number));
  await shoot(page, `castle-${number}-ended`);
  await takeArrow(page);
  check(`Castle ${number}: its window shows`, await shows(page, finishedLook(number)));
};

const winAll = async (page: Page, [level, ...others]: readonly LastLevel[]): Promise<void> => {
  if (level) {
    await winLevel(page, level);
    await winAll(page, others);
  }
};

export const finalLevelChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 8);
  await openGame(page, url);
  await winAll(page, LAST_LEVELS);
  await wait(LONGEST_POP);
  await shoot(page, 'second-windows');
};
