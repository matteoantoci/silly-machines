import { setTimeout as wait } from 'node:timers/promises';
import { withPage } from './chrome.ts';
import { recordAudio } from './smoke-audio.ts';
import { winCastle3 } from './smoke-level.ts';
import { check, reaches, read, shoot, tap } from './smoke-page.ts';
import { openSite, type Site } from './smoke-site.ts';
import type { CDPSession, Page } from 'puppeteer-core';

const SHARPNESS = 1;
const LONGEST_WAIT = 30_000;
const RETURN_EVERY = 500;
const LONG_ENOUGH_TO_RELOAD = 1500;
const FIRST_GAP = { x: 208, y: 206 } as const;

const openUntilStored = async (page: Page, url: string): Promise<void> => {
  await page.goto(url);
  await page.waitForFunction(
    async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated',
    {
      timeout: LONGEST_WAIT,
    }
  );
};

const showsVersion = async (page: Page, version: number): Promise<boolean> => {
  try {
    await page.waitForSelector(`html[data-version="${version}"] .level[data-phase]`, { timeout: LONGEST_WAIT });
    return true;
  } catch {
    return false;
  }
};

const playOffline = async (page: Page, site: Site): Promise<void> => {
  const session = await page.createCDPSession();
  const audio = await recordAudio(session);
  await openUntilStored(page, site.url);
  await site.close();
  await session.send('Network.clearBrowserCache');
  await page.reload();
  check('offline: the game starts after one open with a network', await reaches(page, 'build'));
  audio.reset();
  check('offline: Castle 3 wins', await winCastle3(page));
  check('offline: the run plays its sounds', audio.sources() > 3, `${audio.sources()} sources`);
  await shoot(page, 'offline');
};

const publish = async (page: Page, site: Site, version: number): Promise<void> => {
  site.publish(version);
  await page.waitForFunction(
    async (next) => {
      document.dispatchEvent(new Event('visibilitychange'));
      const registration = await navigator.serviceWorker.getRegistration();
      const isFound = registration?.installing !== null || registration.waiting !== null;
      return isFound || document.documentElement.dataset['version'] === next;
    },
    { timeout: LONGEST_WAIT, polling: RETURN_EVERY },
    String(version)
  );
};

const isUndisturbed = async (page: Page): Promise<boolean> => {
  await wait(LONG_ENOUGH_TO_RELOAD);
  return (await read(page, 'menu')) === '0';
};

const finishOldWorker = async (session: CDPSession): Promise<void> => {
  await session.send('ServiceWorker.stopAllWorkers');
};

const updateDuringALevel = async (page: Page, site: Site, session: CDPSession): Promise<void> => {
  await reaches(page, 'build');
  await tap(page, [FIRST_GAP]);
  await publish(page, site, 2);
  await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.waiting !== null, {
    timeout: LONGEST_WAIT,
  });
  check('update: a level goes on while an update waits', await isUndisturbed(page));
  await page.reload();
  await wait(LONG_ENOUGH_TO_RELOAD);
  await reaches(page, 'build');
  await tap(page, [FIRST_GAP]);
  await finishOldWorker(session);
  check('update: a touch stops the reload of an update that has started', await isUndisturbed(page));
};

const updateBeforeTheFirstTouch = async (page: Page, site: Site, session: CDPSession): Promise<void> => {
  await page.reload();
  check('update: the next open has the new version', await showsVersion(page, 2));
  await publish(page, site, 3);
  await wait(LONG_ENOUGH_TO_RELOAD);
  await finishOldWorker(session);
  check('update: an untouched first screen applies it at once', await showsVersion(page, 3));
};

const updateTheGame = async (page: Page, site: Site): Promise<void> => {
  const session = await page.createCDPSession();
  await session.send('ServiceWorker.enable');
  await openUntilStored(page, site.url);
  await page.reload();
  await updateDuringALevel(page, site, session);
  await updateBeforeTheFirstTouch(page, site, session);
};

const withSite = async (play: (page: Page, site: Site) => Promise<void>): Promise<void> => {
  const site = await openSite();
  try {
    await withPage(SHARPNESS, async (page) => play(page, site));
  } finally {
    await site.close();
  }
};

export const offlineChecks = async (): Promise<void> => {
  await withSite(playOffline);
  await withSite(updateTheGame);
};
