import { recordAudio } from './smoke-audio.ts';
import { levelChecks } from './smoke-level.ts';
import { finishFirstLevels, openCastle3, progressChecks } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

export const castle3Checks = async (page: Page, url: string): Promise<void> => {
  const audio = await recordAudio(await page.createCDPSession());
  await finishFirstLevels(page);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openCastle3(page);
  await levelChecks(page, audio);
  await progressChecks(page);
};
