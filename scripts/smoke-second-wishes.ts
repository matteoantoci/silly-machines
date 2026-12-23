import { setTimeout as wait } from 'node:timers/promises';
import { check, reaches, read, shoot, shows, tap, tapOn, type Point } from './smoke-page.ts';
import type { Page } from 'puppeteer-core';

const CASTLE_DOOR: Point = { x: 318, y: 230 };
const ARROW: Point = { x: 738, y: 58 };
const GO: Point = { x: 98, y: 308 };
const EMPTY_WALL: Point = { x: 620, y: 40 };
const MENU_POP = 400;
const LONGEST_POP = 1200;

interface Choice {
  readonly gap: Point;
  readonly plate: Point;
}

interface SecondWish {
  readonly number: number;
  readonly name: string;
  readonly placement: string;
  readonly choices: readonly [Choice, Choice, Choice];
}

const SECOND_WISHES: readonly SecondWish[] = [
  {
    number: 9,
    name: 'the king gets his bath',
    placement: 'cheese boot fan',
    choices: [
      { gap: { x: 205, y: 178 }, plate: { x: 311, y: 269 } },
      { gap: { x: 400, y: 273 }, plate: { x: 562, y: 175 } },
      { gap: { x: 318, y: 107 }, plate: { x: 264, y: 198 } },
    ],
  },
  {
    number: 10,
    name: 'the ghost gets its teddy bear',
    placement: 'cushion cheese boot',
    choices: [
      { gap: { x: 208, y: 205 }, plate: { x: 311, y: 296 } },
      { gap: { x: 354, y: 191 }, plate: { x: 300, y: 282 } },
      { gap: { x: 546, y: 292 }, plate: { x: 384, y: 194 } },
    ],
  },
  {
    number: 11,
    name: 'the dragon gets its marshmallow',
    placement: 'boot cushion cheese',
    choices: [
      { gap: { x: 204, y: 150 }, plate: { x: 203, y: 241 } },
      { gap: { x: 399, y: 228 }, plate: { x: 561, y: 130 } },
      { gap: { x: 528, y: 304 }, plate: { x: 366, y: 206 } },
    ],
  },
  {
    number: 12,
    name: 'the knight gets his sandwich',
    placement: 'fan boot fan',
    choices: [
      { gap: { x: 196, y: 128 }, plate: { x: 419, y: 219 } },
      { gap: { x: 402, y: 256 }, plate: { x: 456, y: 158 } },
      { gap: { x: 545, y: 96 }, plate: { x: 707, y: 187 } },
    ],
  },
];

const finishFirstWishes = async (page: Page): Promise<void> => {
  await page.evaluateOnNewDocument(() => {
    const finished = Array.from({ length: 8 }, (_, i) => `castle-${i + 1}`);
    const seenParts = ['cushion', 'cheese', 'fan', 'boot'];
    const progress = { version: 1, finished, placements: {}, seenParts };
    localStorage.setItem('silly-machines:progress', JSON.stringify(progress));
  });
};

const shootMenus = async (page: Page, number: number, [choice, ...others]: readonly Choice[]): Promise<void> => {
  if (!choice) {
    return;
  }
  await tap(page, [choice.gap]);
  await wait(MENU_POP);
  await shoot(page, `castle-${number}-menu-${others.length}`);
  await tap(page, [EMPTY_WALL]);
  await shootMenus(page, number, others);
};

const winLevel = async (page: Page, { number, name, placement, choices }: SecondWish): Promise<void> => {
  await tapOn(page, `.number.open[data-number="${number}"]`);
  await shows(page, '.level[data-phase]');
  await wait(LONGEST_POP);
  await shoot(page, `castle-${number}-opening`);
  await tap(page, [EMPTY_WALL]);
  await reaches(page, 'build');
  await shoot(page, `castle-${number}-level`);
  await shootMenus(page, number, choices);
  await tap(
    page,
    choices.flatMap(({ gap, plate }) => [gap, plate])
  );
  check(`Castle ${number}: taps on the four plates place the parts`, (await read(page, 'placement')) === placement);
  await tap(page, [GO]);
  check(`Castle ${number}: ${name}`, await reaches(page, 'ended'));
  await shows(page, '.arrow.onward');
  await shoot(page, `castle-${number}-ended`);
  await tap(page, [ARROW]);
  check(`Castle ${number}: its face shows`, await shows(page, `.number.finished[data-number="${number}"] .face`));
};

const winAll = async (page: Page, [level, ...others]: readonly SecondWish[]): Promise<void> => {
  if (level) {
    await winLevel(page, level);
    await winAll(page, others);
  }
};

export const secondWishChecks = async (page: Page, url: string): Promise<void> => {
  await finishFirstWishes(page);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  await winAll(page, SECOND_WISHES);
  await wait(LONGEST_POP);
  await shoot(page, 'second-faces');
};
