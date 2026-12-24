import { withPage } from './chrome.ts';
import { check, comes, count, shoot, shows, tap } from './smoke-page.ts';
import { BACK, CASTLE_DOOR, EMPTY_WALL } from './smoke-points.ts';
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
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  await tap(page, [BACK]);
  check('professor: he says hello again after a place', await comes(page, HELLO));
};

export const missingClipChecks = async (url: string): Promise<void> =>
  withPage(1, async (page) => {
    const session = await page.createCDPSession();
    await session.send('Network.enable');
    await session.send('Network.setBlockedURLs', {
      urlPatterns: [
        { urlPattern: '*://*:*/*/professor-hello*', block: true },
        { urlPattern: '*://*:*/*/professor-idle*', block: true },
      ],
    });
    await page.goto(url, { waitUntil: 'networkidle2' });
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
  });
