import { LEVELS } from '../src/model/levels/index.ts';
import { storedProgress } from '../src/model/progress.ts';
import { storedSession } from '../src/model/session/index.ts';
import { PROGRESS_KEY } from '../src/shell/progress.ts';
import { SESSION_KEYS } from '../src/shell/session-keys.ts';
import { pageMorning } from './page-clock.ts';
import type { SessionState } from '../src/model/session/index.ts';
import type { Page } from 'puppeteer-core';

const MINUTE = 60_000;
const RECORDS = { session: SESSION_KEYS.session, progress: PROGRESS_KEY } as const;

const usedToday = (minutes: number): SessionState['today'] => ({
  start: new Date(pageMorning()).setHours(5),
  usedMs: minutes * MINUTE,
});

export const NEARLY_USED: SessionState = { kind: 'awake', today: usedToday(44), byParent: false };

export const USED_UP: SessionState = { kind: 'awake', today: usedToday(45), byParent: false };

export const ASLEEP_FOR_AN_HOUR: SessionState = {
  kind: 'asleep',
  until: pageMorning() + 60 * MINUTE,
  today: usedToday(15),
};

export const READY_TO_WAKE: SessionState = { kind: 'asleep', until: pageMorning() - MINUTE, today: usedToday(15) };

export const finishLevels = async (page: Page, last: number): Promise<void> => {
  const finished = LEVELS.slice(0, last).map(({ id }) => id);
  const seenParts = LEVELS.flatMap(({ menu }) => menu);
  await page.evaluateOnNewDocument(
    (key, record) => {
      if (localStorage.getItem(key) === null) {
        localStorage.setItem(key, record);
      }
    },
    RECORDS.progress,
    JSON.stringify(storedProgress({ finished, placements: {}, seenParts: [...new Set(seenParts)] }))
  );
};

export const startWith = async (page: Page, url: string, state: SessionState): Promise<void> => {
  const seed = await page.evaluateOnNewDocument(
    (key, record) => localStorage.setItem(key, record),
    RECORDS.session,
    JSON.stringify(storedSession(state))
  );
  await page.goto(url, { waitUntil: 'networkidle2' });
  await page.removeScriptToEvaluateOnNewDocument(seed.identifier);
};

export const recordOf = async (page: Page, record: keyof typeof RECORDS): Promise<string> =>
  page.evaluate((key) => localStorage.getItem(key) ?? '', RECORDS[record]);

export const sessionKind = async (page: Page): Promise<string> =>
  /"kind":"([a-z]+)"/u.exec(await recordOf(page, 'session'))?.[1] ?? 'none';

export const seenParts = async (page: Page): Promise<string> =>
  /"seenParts":\[(.*?)\]/u.exec(await recordOf(page, 'progress'))?.[1] ?? '';

export const storageOf = async (page: Page): Promise<string> =>
  page.evaluate(() =>
    JSON.stringify(Object.entries(localStorage).toSorted(([one], [other]) => one.localeCompare(other)))
  );
