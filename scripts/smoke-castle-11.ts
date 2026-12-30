import { recordAudio } from './smoke-audio.ts';
import { goChecks, openingChecks, stopChecks } from './smoke-hints.ts';
import { endingChecks, menuChecks, rightPartChecks, wrongPartChecks } from './smoke-level.ts';
import { openGame, openLevel } from './smoke-player.ts';
import { progressChecks } from './smoke-progress.ts';
import { finishLevels } from './smoke-storage.ts';
import type { Page } from 'puppeteer-core';

export const castle11Checks = async (page: Page, url: string): Promise<void> => {
  const audio = await recordAudio(await page.createCDPSession());
  await finishLevels(page, 10);
  await openGame(page, url);
  await openLevel(page, 11);
  await openingChecks(page);
  await menuChecks(page, audio);
  await wrongPartChecks(page, audio);
  await stopChecks(page);
  await rightPartChecks(page);
  await goChecks(page);
  await endingChecks(page);
  await progressChecks(page);
};
