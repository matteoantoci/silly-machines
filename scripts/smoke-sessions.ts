import { setTimeout as wait } from 'node:timers/promises';
import { check, count, shoot, shows, tap, tapOn } from './smoke-page.ts';
import {
  closeParentArea,
  goBack,
  isNight,
  openAnyLevel,
  openCastle,
  openGame,
  openLevel,
  openParentArea,
  resetProgress,
} from './smoke-player.ts';
import { PROFESSOR_IN_BED } from './smoke-points.ts';
import { publish, showsVersion, waitForTheWorker, withSite } from './smoke-site.ts';
import {
  ASLEEP_FOR_AN_HOUR,
  finishLevels,
  READY_TO_WAKE,
  recordOf,
  sessionKind,
  startWith,
  USED_UP,
} from './smoke-storage.ts';
import type { Page } from 'puppeteer-core';

const SUN_SINKS = 3200;
const FADE = 2100;

const statusOf = async (page: Page): Promise<string> =>
  page.$eval('.play-sessions [role="status"]', ({ textContent }) => textContent);

const changeALimit = async (page: Page): Promise<void> => {
  await openParentArea(page);
  const status = await statusOf(page);
  check('sessions: the parent sees the minutes used today', status.startsWith('0 of 45 minutes used today'), status);
  await tapOn(page, '[aria-label="Minutes per session"] [data-value="5"]');
  await tapOn(page, '[aria-label="Minutes per day"] [data-value="30"]');
  await shoot(page, 'play-sessions');
  await closeParentArea(page);
  await openCastle(page);
  check('sessions: a session starts with the sun of the day', await shows(page, '.place [data-sun="day"]'));
  await shoot(page, 'sun-day');
  await openLevel(page, 11);
  check('sessions: the first level of a session has no sunset', await shows(page, '.level[data-last="false"]'));
  await goBack(page);
  check('sessions: the changed limit moves the sun', await shows(page, '.place .sun.sinks'));
  await wait(SUN_SINKS);
  check('sessions: the sun is at the sunset', (await count(page, '[data-sun="sunset"]')) === 1);
  await shoot(page, 'sun-sunset');
};

const keepTheLimits = async (page: Page): Promise<void> => {
  await page.reload({ waitUntil: 'networkidle2' });
  await openParentArea(page);
  const pressed = await page.$$eval('[aria-pressed="true"]', (buttons) =>
    buttons.map((button) => button.getAttribute('data-value')).join(' ')
  );
  check('sessions: the limits stay after a new start', pressed === '5 30 60 1200', pressed);
  const open = await statusOf(page);
  check(
    'sessions: the open session stays after a new start',
    /of 30 minutes.* of 5 in this session$/u.test(open),
    open
  );
};

const wakeTheProfessor = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, READY_TO_WAKE);
  check('sessions: the dawn shows after the rest time', await shows(page, '.night-title.ready'));
  await shoot(page, 'ready-to-wake');
  await tap(page, [PROFESSOR_IN_BED]);
  check('sessions: her tap wakes the professor', await shows(page, '.workshop-wake-up'));
  await wait(500);
  await shoot(page, 'wake-up');
  check('sessions: the doors come back', await shows(page, '.workshop .door'));
  await openCastle(page);
  check('sessions: a new session starts', await shows(page, '.place [data-sun="day"]'));
};

const parentAtNight = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, ASLEEP_FOR_AN_HOUR);
  await isNight(page);
  check('sessions: the parent area opens at night', await openParentArea(page));
  const status = await statusOf(page);
  check(
    'sessions: the parent sees the time until the professor wakes',
    status === '15 of 45 minutes used today · the professor sleeps for 60 min more' ||
      status === '15 of 45 minutes used today · the professor sleeps for 1 h more',
    status
  );
  await shoot(page, 'play-sessions-night');
  const before = await recordOf(page, 'session');
  await openAnyLevel(page, 11);
  check('sessions: any level opens at night with no sunset', await shows(page, '.level[data-last="false"]'));
  await goBack(page);
  await shows(page, '.parent-area');
  await resetProgress(page);
  await closeParentArea(page);
  check('sessions: Done at night goes to the night', await isNight(page));
  check('sessions: any level and the reset change no session', (await recordOf(page, 'session')) === before);
};

const openASessionNow = async (page: Page): Promise<void> => {
  await openParentArea(page);
  await tapOn(page, '.open-session');
  await closeParentArea(page);
  check('sessions: "Open a new session now" wakes the professor', await shows(page, '.workshop-wake-up'));
  check('sessions: the doors come back for the new session', await shows(page, '.workshop .door'));
};

const useTheDay = async (page: Page, url: string): Promise<void> => {
  await startWith(page, url, USED_UP);
  check('sessions: the workshop turns dark when the day is used', await isNight(page));
  await wait(FADE);
  check('sessions: the professor sleeps when the day is used', (await sessionKind(page)) === 'asleep');
};

const updateAtNight = async (page: Page, url: string, release: () => Promise<void>): Promise<void> => {
  await startWith(page, url, ASLEEP_FOR_AN_HOUR);
  await waitForTheWorker(page);
  await page.reload();
  await isNight(page);
  await release();
  const isNew = await showsVersion(page, 2, '.night-title');
  check('sessions: an update applies at night before a touch', isNew);
};

export const sessionChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await openGame(page, url);
  await changeALimit(page);
  await keepTheLimits(page);
};

export const nightChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await wakeTheProfessor(page, url);
  await parentAtNight(page, url);
  await openASessionNow(page);
  await useTheDay(page, url);
};

export const nightUpdateChecks = async (): Promise<void> => {
  await withSite(async (page, site) => updateAtNight(page, site.url, async () => publish(page, site, 2)));
};
