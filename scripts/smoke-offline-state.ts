import { setTimeout as wait } from 'node:timers/promises';
import { publish, showsVersion, withSite } from './smoke-offline.ts';
import { check, shoot, shows, tapOn } from './smoke-page.ts';
import { openParentArea } from './smoke-parent.ts';
import type { Site } from './smoke-site.ts';
import type { Page } from 'puppeteer-core';

const LATE_FILE = 'sounds/roll.m4a';
const NEXT_CHECK = 2500;

const lineOf = async (page: Page): Promise<string> =>
  page.$eval('.offline-state [role="status"]', (line) => {
    line.scrollIntoView({ block: 'center' });
    return line.textContent;
  });

const openAgain = async (page: Page): Promise<void> => {
  await tapOn(page, '.parent-done');
  await openParentArea(page);
  await wait(300);
};

const removeFile = async (page: Page, end: string): Promise<void> =>
  page.evaluate(async (name) => {
    const [cacheName = ''] = await caches.keys();
    const cache = await caches.open(cacheName);
    const requests = await cache.keys();
    await Promise.all(requests.filter(({ url }) => url.includes(name)).map(async (request) => cache.delete(request)));
  }, end);

const leaveServiceWorker = async (page: Page): Promise<void> =>
  page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.unregister();
  });

const watchTheState = async (page: Page, site: Site): Promise<void> => {
  const release = site.holdBack(LATE_FILE);
  await page.goto(site.url);
  await openParentArea(page);
  await wait(NEXT_CHECK);
  const early = await lineOf(page);
  check('offline state: not complete while a file is missing', /^Not complete: [1-9]\d* of \d+ /u.test(early), early);
  await shoot(page, 'parent-not-complete');
  release();
  const isComplete = await shows(page, '.offline-state[data-state="complete"]');
  check('offline state: complete when every file is stored', isComplete, await lineOf(page));
  await shoot(page, 'parent-complete');
  await removeFile(page, 'dragon-sneeze');
  await openAgain(page);
  const damaged = await lineOf(page);
  check('offline state: one lost file is not complete', damaged.startsWith('Not complete: 1 of '), damaged);
  await leaveServiceWorker(page);
  await openAgain(page);
  const left = await lineOf(page);
  check('offline state: no service worker is not stored', left.startsWith('Not stored'), left);
};

const startOffline = async (page: Page, site: Site): Promise<void> => {
  await page.goto(site.url);
  await openParentArea(page);
  await shows(page, '.offline-state[data-state="complete"]');
  await site.close();
  await page.reload();
  await openParentArea(page);
  check(
    'offline state: complete with no network',
    await shows(page, '.offline-state[data-state="complete"]'),
    await lineOf(page)
  );
};

const updateTheFiles = async (page: Page, site: Site): Promise<void> => {
  await page.goto(site.url);
  await openParentArea(page);
  await shows(page, '.offline-state[data-state="complete"]');
  await page.reload();
  await shows(page, '.workshop');
  await publish(page, site, 2);
  await showsVersion(page, 2);
  await openParentArea(page);
  check(
    'offline state: complete after an update',
    await shows(page, '.offline-state[data-state="complete"]'),
    await lineOf(page)
  );
};

export const offlineStateChecks = async (): Promise<void> => {
  await withSite(watchTheState);
};

export const completeOfflineChecks = async (): Promise<void> => {
  await withSite(startOffline);
};

export const completeUpdateChecks = async (): Promise<void> => {
  await withSite(updateTheFiles);
};
