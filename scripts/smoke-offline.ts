import { setTimeout as wait } from 'node:timers/promises';
import { recordAudio } from './smoke-audio.ts';
import { check, read, shoot, shows, tap } from './smoke-page.ts';
import { goHome, openLevel, skipOpening, winLevel } from './smoke-player.ts';
import { CASTLE_11, EMPTY_WALL, gapAt } from './smoke-points.ts';
import { publish, showsVersion, waitForTheWorker, withSite, type Site } from './smoke-site.ts';
import { finishLevels } from './smoke-storage.ts';
import type { CDPSession, Page } from 'puppeteer-core';

const LONGEST_WAIT = 30_000;
const LONG_ENOUGH_TO_RELOAD = 1500;
const RELEASE = 'send-the-request';

const openUntilStored = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await page.goto(url);
  await waitForTheWorker(page);
};

const playOffline = async (page: Page, site: Site): Promise<void> => {
  const session = await page.createCDPSession();
  const audio = await recordAudio(session);
  await openUntilStored(page, site.url);
  await site.close();
  await session.send('Network.clearBrowserCache');
  await page.reload();
  check('offline: the game starts after one open with a network', await shows(page, '.workshop'));
  await openLevel(page, 11);
  audio.reset();
  check('offline: Castle 11 wins', await winLevel(page, 11));
  check('offline: the run plays its sounds', audio.sources() > 3, `${audio.sources()} sources`);
  await shoot(page, 'offline');
};

const isUndisturbed = async (page: Page): Promise<boolean> => {
  await wait(LONG_ENOUGH_TO_RELOAD);
  return (await read(page, 'menu')) === '0';
};

const finishOldWorker = async (session: CDPSession): Promise<void> => {
  await session.send('ServiceWorker.stopAllWorkers');
};

const openMenu = async (page: Page): Promise<void> => {
  await openLevel(page, 11);
  await skipOpening(page);
  await tap(page, [gapAt(CASTLE_11, 0)]);
};

const publishAndStore = async (page: Page, site: Site, version: number): Promise<void> => {
  await publish(page, site, version);
  await page.waitForFunction(async () => (await navigator.serviceWorker.getRegistration())?.waiting !== null, {
    timeout: LONGEST_WAIT,
  });
};

const holdBackTheRequest = async (page: Page): Promise<() => Promise<void>> => {
  const { identifier } = await page.evaluateOnNewDocument((release) => {
    const { prototype } = ServiceWorker;
    const original = Object.getOwnPropertyDescriptor(prototype, 'postMessage') ?? {};
    prototype.postMessage = function hold(this: ServiceWorker, message: unknown) {
      const send = (): void => {
        Object.defineProperty(prototype, 'postMessage', original);
        this.postMessage(message, {});
      };
      window.addEventListener(release, send, { once: true });
    };
  }, RELEASE);
  return async () => {
    await page.removeScriptToEvaluateOnNewDocument(identifier);
    await page.evaluate((release) => window.dispatchEvent(new Event(release)), RELEASE);
  };
};

const updateDuringALevel = async (page: Page, site: Site, session: CDPSession): Promise<void> => {
  await openMenu(page);
  await publishAndStore(page, site, 2);
  check('update: a level goes on while an update waits', await isUndisturbed(page));
  const sendRequest = await holdBackTheRequest(page);
  await page.reload();
  await wait(LONG_ENOUGH_TO_RELOAD);
  await openMenu(page);
  await sendRequest();
  await finishOldWorker(session);
  check('update: an update that has started applies also after a touch', await showsVersion(page, 2));
};

const updateOnTheWayBack = async (page: Page, site: Site, session: CDPSession): Promise<void> => {
  await openMenu(page);
  await publishAndStore(page, site, 3);
  await tap(page, [EMPTY_WALL]);
  await goHome(page);
  await finishOldWorker(session);
  check('update: the way back to the workshop applies it', await showsVersion(page, 3));
};

const updateBeforeTheFirstTouch = async (page: Page, site: Site, session: CDPSession): Promise<void> => {
  await shows(page, '.workshop');
  await openMenu(page);
  await publishAndStore(page, site, 4);
  await page.reload();
  await wait(LONG_ENOUGH_TO_RELOAD);
  await finishOldWorker(session);
  check('update: the next open has the new version', await showsVersion(page, 4));
  await publish(page, site, 5);
  await wait(LONG_ENOUGH_TO_RELOAD);
  await finishOldWorker(session);
  check('update: an untouched workshop applies it at once', await showsVersion(page, 5));
};

const updateTheGame = async (page: Page, site: Site): Promise<void> => {
  const session = await page.createCDPSession();
  await session.send('ServiceWorker.enable');
  await openUntilStored(page, site.url);
  await page.reload();
  await updateDuringALevel(page, site, session);
  await updateOnTheWayBack(page, site, session);
  await updateBeforeTheFirstTouch(page, site, session);
};

export const offlineChecks = async (): Promise<void> => {
  await withSite(playOffline);
};

export const updateChecks = async (): Promise<void> => {
  await withSite(updateTheGame);
};
