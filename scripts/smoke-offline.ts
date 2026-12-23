import { setTimeout as wait } from 'node:timers/promises';
import { withPage } from './chrome.ts';
import { recordAudio } from './smoke-audio.ts';
import { winCastle3 } from './smoke-level.ts';
import { check, reaches, read, shoot, shows, tap } from './smoke-page.ts';
import { finishFirstLevels, openCastle3 } from './smoke-progress.ts';
import { openSite, type Site } from './smoke-site.ts';
import type { CDPSession, Page } from 'puppeteer-core';

const SHARPNESS = 1;
const LONGEST_WAIT = 30_000;
const RETURN_EVERY = 500;
const LONG_ENOUGH_TO_RELOAD = 1500;
const RELEASE = 'send-the-request';
const BACK = { x: 70, y: 25 } as const;
const FIRST_GAP = { x: 208, y: 206 } as const;
const BESIDE_THE_MENU = { x: 700, y: 30 } as const;

const openUntilStored = async (page: Page, url: string): Promise<void> => {
  await finishFirstLevels(page);
  await page.goto(url);
  await page.waitForFunction(
    async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated',
    {
      timeout: LONGEST_WAIT,
    }
  );
};

export const showsVersion = async (page: Page, version: number, screen = '.workshop'): Promise<boolean> => {
  try {
    await page.waitForSelector(`html[data-version="${version}"] ${screen}`, { timeout: LONGEST_WAIT });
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
  check('offline: the game starts after one open with a network', await shows(page, '.workshop'));
  await openCastle3(page);
  audio.reset();
  check('offline: Castle 3 wins', await winCastle3(page));
  check('offline: the run plays its sounds', audio.sources() > 3, `${audio.sources()} sources`);
  await shoot(page, 'offline');
};

export const publish = async (page: Page, site: Site, version: number): Promise<void> => {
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

const openMenu = async (page: Page): Promise<void> => {
  await openCastle3(page);
  await reaches(page, 'build');
  await tap(page, [FIRST_GAP]);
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
  await tap(page, [BESIDE_THE_MENU, BACK]);
  await shows(page, '.place');
  await tap(page, [BACK]);
  await shows(page, '.workshop');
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

export const withSite = async (play: (page: Page, site: Site) => Promise<void>): Promise<void> => {
  const site = await openSite();
  try {
    await withPage(SHARPNESS, async (page) => play(page, site));
  } finally {
    await site.close();
  }
};

export const offlineChecks = async (): Promise<void> => {
  await withSite(playOffline);
};

export const updateChecks = async (): Promise<void> => {
  await withSite(updateTheGame);
};
