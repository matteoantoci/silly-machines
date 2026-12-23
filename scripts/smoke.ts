import { withPage } from './chrome.ts';
import { withServer } from './server.ts';
import { recordAudio } from './smoke-audio.ts';
import { lastLevelChecks, noEndChecks } from './smoke-last-level.ts';
import { levelChecks } from './smoke-level.ts';
import { newPartChecks, newPartUprightChecks } from './smoke-new-parts.ts';
import { offlineStateChecks } from './smoke-offline-state.ts';
import { offlineChecks } from './smoke-offline.ts';
import { check, report } from './smoke-page.ts';
import { parentChecks, parentUprightChecks } from './smoke-parent.ts';
import { firstLevelChecks, openCastle3, progressChecks, workshopChecks } from './smoke-progress.ts';
import { saveCodeChecks } from './smoke-save-code.ts';
import { secondWishChecks } from './smoke-second-wishes.ts';
import { nightUpdateChecks, sessionChecks } from './smoke-sessions.ts';
import { uprightChecks } from './smoke-upright.ts';
import type { Page } from 'puppeteer-core';

const SHARPNESS = 3;
const INSETS = { top: 0, bottom: 21, left: 47, right: 47 } as const;

const smoke = async (page: Page, url: string): Promise<void> => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const session = await page.createCDPSession();
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets: INSETS });
  const audio = await recordAudio(session);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await workshopChecks(page);
  await firstLevelChecks(page);
  await openCastle3(page);
  await levelChecks(page, audio);
  await progressChecks(page);
  check('the page has no error', errors.length === 0, errors.join('; '));
};

await withServer('smoke', async (url) => {
  await withPage(SHARPNESS, async (page) => smoke(page, url));
  await withPage(SHARPNESS, async (page) => secondWishChecks(page, url));
  await withPage(SHARPNESS, async (page) => uprightChecks(page, url));
  await withPage(SHARPNESS, async (page) => newPartChecks(page, url));
  await withPage(SHARPNESS, async (page) => newPartUprightChecks(page, url));
  await withPage(SHARPNESS, async (page) => parentChecks(page, url));
  await withPage(SHARPNESS, async (page) => parentUprightChecks(page, url));
  await withPage(SHARPNESS, async (page) => saveCodeChecks(page, url));
  await withPage(SHARPNESS, async (page) => sessionChecks(page, url));
  await withPage(SHARPNESS, async (page) => lastLevelChecks(page, url));
  await withPage(SHARPNESS, async (page) => noEndChecks(page, url));
});
await offlineChecks();
await offlineStateChecks();
await nightUpdateChecks();
report();
