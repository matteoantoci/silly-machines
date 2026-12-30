import { nameOf } from '../src/model/level.ts';
import { GO } from '../src/model/stage.ts';
import { check, finishedLook, reaches, shoot, shows, tap } from './smoke-page.ts';
import { ARROW, castleLevel, EMPTY_WALL, numberAt, solutionOf, tapsFor } from './smoke-points.ts';
import { finishLevels, openCastle } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

const winLevels = async (page: Page, [number, ...others]: readonly number[]): Promise<void> => {
  if (number === undefined) {
    return;
  }
  const level = castleLevel(number);
  const parts = solutionOf(level);
  await tap(page, [numberAt(number)]);
  await shows(page, `.level[data-level="castle-${number}"]`);
  await reaches(page, 'opening');
  await tap(page, [EMPTY_WALL]);
  await reaches(page, 'build');
  await shoot(page, `castle-${number}-empty`);
  await tap(page, tapsFor(level, parts));
  check(`Castle ${number} takes its parts with taps`, await shows(page, `.level[data-placement="${nameOf(parts)}"]`));
  await shoot(page, `castle-${number}-full`);
  await tap(page, [GO]);
  check(`Castle ${number} is won`, await reaches(page, 'ended'));
  await shows(page, '.arrow.onward');
  await shoot(page, `castle-${number}-ended`);
  await tap(page, [ARROW]);
  check(`Castle ${number} gives a window`, await shows(page, finishedLook(number, '.new')));
  await winLevels(page, others);
};

export const levelsAfter =
  (finished: number, count: number) =>
  async (page: Page, url: string): Promise<void> => {
    await finishLevels(page, finished);
    await page.goto(url, { waitUntil: 'networkidle2' });
    await openCastle(page);
    await winLevels(
      page,
      Array.from({ length: count }, (_, i) => finished + 1 + i)
    );
  };
