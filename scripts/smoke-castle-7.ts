import { recordAudio } from './smoke-audio.ts';
import { levelChecks } from './smoke-level.ts';
import { finishLevels, openCastle7, progressChecks } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

export const castle7Checks = async (page: Page, url: string): Promise<void> => {
  const audio = await recordAudio(await page.createCDPSession());
  await finishLevels(page, 6);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openCastle7(page);
  await levelChecks(page, audio);
  await progressChecks(page);
};
