import { check, finishedLook, shoot, shows } from './smoke-page.ts';
import { openGame, openLevel, placeParts, runMachine, skipOpening, takeArrow } from './smoke-player.ts';
import { finishLevels } from './smoke-storage.ts';
import type { Page } from 'puppeteer-core';

const winLevels = async (page: Page, [number, ...others]: readonly number[]): Promise<void> => {
  if (number === undefined) {
    return;
  }
  await openLevel(page, number);
  await skipOpening(page);
  await shoot(page, `castle-${number}-empty`);
  check(`Castle ${number} takes its parts with taps`, await placeParts(page, number));
  await shoot(page, `castle-${number}-full`);
  check(`Castle ${number} is won`, await runMachine(page, number));
  await shoot(page, `castle-${number}-ended`);
  await takeArrow(page);
  check(`Castle ${number} gives a window`, await shows(page, finishedLook(number, '.new')));
  await winLevels(page, others);
};

export const levelsAfter =
  (finished: number, count: number) =>
  async (page: Page, url: string): Promise<void> => {
    await finishLevels(page, finished);
    await openGame(page, url);
    await winLevels(
      page,
      Array.from({ length: count }, (_, i) => finished + 1 + i)
    );
  };
