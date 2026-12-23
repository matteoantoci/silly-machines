import { setTimeout as wait } from 'node:timers/promises';
import { nameOf } from '../src/model/level.ts';
import { GO } from '../src/model/stage.ts';
import { check, LONGEST_POP, reaches, read, shoot, shows, tap, tapOn } from './smoke-page.ts';
import { ARROW, castleLevel, EMPTY_WALL, gapAt, solutionOf, tapsFor } from './smoke-points.ts';
import { finishLevels, openCastle } from './smoke-progress.ts';
import type { Point } from '../src/model/level.ts';
import type { Page } from 'puppeteer-core';

const MENU_POP = 400;

const SECOND_WISHES = [
  { number: 9, name: 'the king gets his bath' },
  { number: 10, name: 'the ghost gets its teddy bear' },
  { number: 11, name: 'the dragon gets its marshmallow' },
  { number: 12, name: 'the knight gets his sandwich' },
] as const;

type SecondWish = (typeof SECOND_WISHES)[number];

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

const winLevel = async (page: Page, { number, name }: SecondWish): Promise<void> => {
  const level = castleLevel(number);
  const parts = solutionOf(level);
  await tapOn(page, `.number.open[data-number="${number}"]`);
  await shows(page, '.level[data-phase]');
  await wait(LONGEST_POP);
  await shoot(page, `castle-${number}-opening`);
  await tap(page, [EMPTY_WALL]);
  await reaches(page, 'build');
  await shoot(page, `castle-${number}-level`);
  await shootMenus(
    page,
    number,
    level.gaps.map((_, index) => gapAt(level, index))
  );
  await tap(page, tapsFor(level, parts));
  check(`Castle ${number}: taps on the four plates place the parts`, (await read(page, 'placement')) === nameOf(parts));
  await tap(page, [GO]);
  check(`Castle ${number}: ${name}`, await reaches(page, 'ended'));
  await shows(page, '.arrow.onward');
  await shoot(page, `castle-${number}-ended`);
  await tap(page, [ARROW]);
  check(`Castle ${number}: its face shows`, await shows(page, `.number.finished[data-number="${number}"] .face`));
};

const winAll = async (page: Page, [level, ...others]: readonly SecondWish[]): Promise<void> => {
  if (level) {
    await winLevel(page, level);
    await winAll(page, others);
  }
};

export const secondWishChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 8);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openCastle(page);
  await winAll(page, SECOND_WISHES);
  await wait(LONGEST_POP);
  await shoot(page, 'second-faces');
};
