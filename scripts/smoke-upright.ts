import { winCastle3 } from './smoke-level.ts';
import { check, reaches, read, shoot, shows, tap, toScreen } from './smoke-page.ts';
import { finishFirstLevels } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

const UPRIGHT = { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } as const;
const UPRIGHT_INSETS = { top: 47, bottom: 34, left: 0, right: 0 } as const;
const CASTLE_DOOR = { x: 318, y: 230 } as const;
const LEVEL_3 = { x: 359, y: 166 } as const;
const GO = { x: 98, y: 308 } as const;
const UNDER_THE_NOTCH = { x: 43, y: 308 } as const;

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

const openLevelUpright = async (page: Page): Promise<void> => {
  await shows(page, '.workshop');
  await shoot(page, 'upright-workshop');
  await tap(page, [CASTLE_DOOR]);
  check('upright: the door opens the Castle', await shows(page, '.place'));
  await shoot(page, 'upright-place');
  await tap(page, [LEVEL_3]);
  await shows(page, '.level[data-phase]');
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
  await finishFirstLevels(page);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openLevelUpright(page);
  await checkPicture(page);
  await tap(page, [UNDER_THE_NOTCH]);
  check('upright: a touch under the notch does nothing', (await read(page, 'phase')) === 'build');
  check('upright: Castle 3 wins', await winCastle3(page));
  await shoot(page, 'upright-ended');
  await tap(page, [GO]);
  await reaches(page, 'run');
  await page.setViewport({ ...UPRIGHT, width: 844, height: 390, isLandscape: true });
  check('a turn of the phone does not stop the run', (await read(page, 'phase')) === 'run');
};
