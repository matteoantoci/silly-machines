import { setTimeout as wait } from 'node:timers/promises';
import { isNight } from './smoke-last-level.ts';
import { publish, showsVersion, withSite } from './smoke-offline.ts';
import { check, count, shoot, shows, tap, tapOn } from './smoke-page.ts';
import { HOLD_FOR_THE_RESET, holdReset, openParentArea } from './smoke-parent.ts';
import { BACK, CASTLE_DOOR, numberAt, PROFESSOR_IN_BED } from './smoke-points.ts';
import { finishLevels } from './smoke-progress.ts';
import { ASLEEP_FOR_AN_HOUR, READY_TO_WAKE, recordOf, sessionKind, startWith, USED_UP } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

const SUN_SINKS = 3200;
const FADE = 2100;

const statusOf = async (page: Page): Promise<string> =>
  page.$eval('.play-sessions [role="status"]', ({ textContent }) => textContent);

const changeALimit = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  await openParentArea(page);
  const status = await statusOf(page);
  check('sessions: the parent sees the minutes used today', status.startsWith('0 of 45 minutes used today'), status);
  await tapOn(page, '[aria-label="Minutes per session"] [data-value="5"]');
  await tapOn(page, '[aria-label="Minutes per day"] [data-value="30"]');
  await shoot(page, 'play-sessions');
  await tapOn(page, '.parent-done');
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  check('sessions: a session starts with the sun of the day', await shows(page, '.place [data-sun="day"]'));
  await shoot(page, 'sun-day');
  await tap(page, [numberAt(11)]);
  check('sessions: the first level of a session has no sunset', await shows(page, '.level[data-last="false"]'));
  await tap(page, [BACK]);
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
  await tap(page, [CASTLE_DOOR]);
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
  await tapOn(page, '[data-level="castle-11"]');
  check('sessions: any level opens at night with no sunset', await shows(page, '.level[data-last="false"]'));
  await tap(page, [BACK]);
  await shows(page, '.parent-area');
  await holdReset(page, HOLD_FOR_THE_RESET);
  await tapOn(page, '.parent-done');
  check('sessions: Done at night goes to the night', await isNight(page));
  check('sessions: any level and the reset change no session', (await recordOf(page, 'session')) === before);
};

const openASessionNow = async (page: Page): Promise<void> => {
  await openParentArea(page);
  await tapOn(page, '.open-session');
  await tapOn(page, '.parent-done');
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
  await page.waitForFunction(
    async () => (await navigator.serviceWorker.getRegistration())?.active?.state === 'activated'
  );
  await page.reload();
  await isNight(page);
  await release();
  const isNew = await showsVersion(page, 2, '.night-title');
  check('sessions: an update applies at night before a touch', isNew);
};

export const sessionChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await page.goto(url, { waitUntil: 'networkidle2' });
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
