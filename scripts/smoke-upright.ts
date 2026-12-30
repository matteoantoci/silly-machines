import { GO } from '../src/model/stage.ts';
import { check, reaches, read, shoot, tap, toScreen, UPRIGHT } from './smoke-page.ts';
import { openCastle, openGame, openLevel, winLevel } from './smoke-player.ts';
import { IN_THE_SIDE_ZONE } from './smoke-points.ts';
import { finishLevels } from './smoke-storage.ts';
import type { Page } from 'puppeteer-core';

const UPRIGHT_INSETS = { top: 47, bottom: 34, left: 0, right: 0 } as const;

const drawnAt = async (page: Page, { x, y }: typeof GO): Promise<string> =>
  page.$eval(
    '.stage',
    (stage, left, top) => {
      const { x: right, y: down } = new DOMMatrix(getComputedStyle(stage).transform).transformPoint({
        x: left,
        y: top,
      });
      return `${Math.round(right)} ${Math.round(down)}`;
    },
    x,
    y
  );

const openLevelUpright = async (page: Page, url: string): Promise<void> => {
  await openGame(page, url);
  await shoot(page, 'upright-workshop');
  check('upright: the door opens the Castle', await openCastle(page));
  await shoot(page, 'upright-place');
  await openLevel(page, 11);
  await reaches(page, 'build');
  await shoot(page, 'upright');
};

const checkPicture = async (page: Page): Promise<void> => {
  const { x, y } = toScreen(page, GO);
  const drawn = await drawnAt(page, GO);
  check('upright: the picture turns with the touches', drawn === `${x} ${y}`, drawn);
  const size = await page.$eval('.level', (canvas) => {
    const box = canvas.getBoundingClientRect();
    return [box.left, box.top, box.width, box.height].map(Math.round).join(' ');
  });
  check('upright: the picture fills the screen', size === '0 0 390 844', size);
};

export const uprightChecks = async (page: Page, url: string): Promise<void> => {
  await page.setViewport(UPRIGHT);
  const session = await page.createCDPSession();
  await session.send('Emulation.setSafeAreaInsetsOverride', { insets: UPRIGHT_INSETS });
  await finishLevels(page, 10);
  await openLevelUpright(page, url);
  await checkPicture(page);
  await tap(page, [IN_THE_SIDE_ZONE]);
  check('upright: a touch under the notch does nothing', (await read(page, 'phase')) === 'build');
  check('upright: Castle 11 wins', await winLevel(page, 11));
  await shoot(page, 'upright-ended');
  await tap(page, [GO]);
  await reaches(page, 'run');
  await page.setViewport({ ...UPRIGHT, width: 844, height: 390, isLandscape: true });
  check('a turn of the phone does not stop the run', (await read(page, 'phase')) === 'run');
};
