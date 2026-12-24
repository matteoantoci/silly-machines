import { withPage } from './chrome.ts';
import { isNight } from './smoke-last-level.ts';
import { check, comes, count, missingPictures, shoot, shows, tap } from './smoke-page.ts';
import { BACK, CASTLE_DOOR, EMPTY_WALL, numberAt, PROFESSOR_IN_BED } from './smoke-points.ts';
import { finishLevels } from './smoke-progress.ts';
import { openTheLastLevel } from './smoke-scenes.ts';
import { READY_TO_WAKE, startWith } from './smoke-session-store.ts';
import type { Page } from 'puppeteer-core';

const AT_ONCE = 1500;
const HELLO = '.workshop .professor-clip[data-clip="hello"]';
const IDLE = '.workshop .professor-clip[data-clip="idle"]';

const pointsWithin = async (page: Page, timeout: number): Promise<boolean> => {
  try {
    await page.waitForFunction(
      () => {
        const canvas = document.querySelector<HTMLCanvasElement>('.workshop canvas.professor-clip');
        const { width = 0, height = 0 } = canvas ?? {};
        const nearTheDoor = Math.round(width * 0.75);
        const pixels = canvas?.getContext('2d')?.getImageData(nearTheDoor, 0, width - nearTheDoor, height).data;
        return pixels?.some((value) => value > 0) ?? false;
      },
      { timeout, polling: 'raf' }
    );
    return true;
  } catch {
    return false;
  }
};

export const professorChecks = async (page: Page, url: string): Promise<void> => {
  await page.goto(url, { waitUntil: 'networkidle2' });
  check('professor: he says hello when the workshop opens', await comes(page, HELLO));
  check('professor: he points at the door', await pointsWithin(page, AT_ONCE));
  await shoot(page, 'professor-hello');
  check('professor: the idle follows', await comes(page, IDLE));
  await tap(page, [EMPTY_WALL]);
  check('professor: he points again at a tap beside the door', await pointsWithin(page, AT_ONCE));
  await shoot(page, 'professor-points');
  check('professor: the idle comes back', await comes(page, IDLE));
  const inThePlace = await missingPictures(page, '.place', async () => tap(page, [CASTLE_DOOR]));
  check('professor: the place opens with all its pictures', inThePlace === 0, `${inThePlace} missing`);
  await shows(page, '.place');
  const inTheRoom = await missingPictures(page, '.workshop', async () => tap(page, [BACK]));
  check('professor: the workshop comes back with all its pictures', inTheRoom === 0, `${inTheRoom} missing`);
  check('professor: he says hello again after a place', await comes(page, HELLO));
};

const CLIPS = ['hello', 'idle', 'pocket', 'yawn', 'to-bed', 'wake-up'] as const;

const blockTheClips = async (page: Page): Promise<void> => {
  const session = await page.createCDPSession();
  await session.send('Network.enable');
  await session.send('Network.setBypassServiceWorker', { bypass: true });
  await session.send('Network.setBlockedURLs', {
    urlPatterns: CLIPS.map((clip) => ({ urlPattern: `*://*:*/*/professor-${clip}*`, block: true })),
  });
};

const openWithoutClips = async (page: Page): Promise<void> => {
  check('missing clips: the dragon still looks out of the door', await comes(page, '.door .dweller'));
  await tap(page, [EMPTY_WALL]);
  check(
    'missing clips: the professor stands as the still picture',
    (await page.$eval('.workshop .professor', (still) => getComputedStyle(still).visibility)) === 'visible' &&
      (await count(page, '.professor-clip[data-clip=""]')) === 1
  );
  await shoot(page, 'professor-still');
  await tap(page, [CASTLE_DOOR]);
  check('missing clips: the door opens the Castle', await shows(page, '.place'));
};

const showPartsWithoutClips = async (page: Page): Promise<void> => {
  await tap(page, [numberAt(1)]);
  check('missing clips: the new-part scene starts', await comes(page, '.new-part[data-part="cushion"][data-clip=""]'));
  check('missing clips: the new-part scenes end', await comes(page, '.level[data-phase="opening"]'));
};

const sleepWithoutClips = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, 10);
  await openTheLastLevel(page, url);
  await shows(page, '.level[data-last="true"]');
  await tap(page, [BACK]);
  check('missing clips: the goodbye starts', await comes(page, '.workshop-goodbye'));
  check('missing clips: the night follows the goodbye', await isNight(page));
  await startWith(page, url, READY_TO_WAKE);
  await shows(page, '.night-title.ready');
  await tap(page, [PROFESSOR_IN_BED]);
  check('missing clips: the wake-up starts', await comes(page, '.workshop-wake-up'));
  check('missing clips: the doors come back', await shows(page, '.workshop .door'));
};

const withoutClips = async (play: (page: Page) => Promise<void>): Promise<void> =>
  withPage(1, async (page) => {
    await blockTheClips(page);
    await play(page);
  });

export const missingClipChecks = async (url: string): Promise<void> => {
  await withoutClips(async (page) => {
    await page.goto(url, { waitUntil: 'networkidle2' });
    await openWithoutClips(page);
    await showPartsWithoutClips(page);
  });
  await withoutClips(async (page) => sleepWithoutClips(page, url));
};
