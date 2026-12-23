import { check, reaches, shoot, shows, tap, type Point } from './smoke-page.ts';
import type { Page } from 'puppeteer-core';

const CASTLE_DOOR: Point = { x: 318, y: 230 };
const EMPTY_WALL: Point = { x: 620, y: 40 };
const GO: Point = { x: 98, y: 308 };
const ARROW: Point = { x: 738, y: 58 };

interface HarderLevel {
  readonly number: number;
  readonly button: Point;
  readonly parts: string;
  readonly taps: readonly Point[];
}

const HARDER_LEVELS: readonly HarderLevel[] = [
  {
    number: 5,
    button: { x: 611, y: 166 },
    parts: 'cheese cushion boot',
    taps: [
      { x: 176, y: 146 },
      { x: 311, y: 237 },
      { x: 412, y: 304 },
      { x: 412, y: 206 },
      { x: 542, y: 304 },
      { x: 434, y: 206 },
    ],
  },
  {
    number: 6,
    button: { x: 737, y: 166 },
    parts: 'fan cheese fan',
    taps: [
      { x: 215, y: 106 },
      { x: 215, y: 197 },
      { x: 428, y: 216 },
      { x: 320, y: 307 },
      { x: 592, y: 256 },
      { x: 592, y: 158 },
    ],
  },
  {
    number: 7,
    button: { x: 107, y: 292 },
    parts: 'boot cushion fan',
    taps: [
      { x: 196, y: 136 },
      { x: 203, y: 227 },
      { x: 455, y: 304 },
      { x: 563, y: 206 },
      { x: 578, y: 126 },
      { x: 470, y: 217 },
    ],
  },
  {
    number: 8,
    button: { x: 233, y: 292 },
    parts: 'cushion cheese cushion',
    taps: [
      { x: 200, y: 206 },
      { x: 203, y: 297 },
      { x: 374, y: 198 },
      { x: 266, y: 289 },
      { x: 508, y: 304 },
      { x: 508, y: 206 },
    ],
  },
];

const finishEasyLevels = async (page: Page): Promise<void> => {
  await page.evaluateOnNewDocument(() => {
    const finished = ['castle-1', 'castle-2', 'castle-3', 'castle-4'];
    const seenParts = ['cushion', 'cheese', 'boot', 'fan'];
    localStorage.setItem(
      'silly-machines:progress',
      JSON.stringify({ version: 1, finished, placements: {}, seenParts })
    );
  });
};

const winLevels = async (page: Page, [level, ...others]: readonly HarderLevel[]): Promise<void> => {
  if (!level) {
    return;
  }
  const { number, button, parts, taps } = level;
  await tap(page, [button]);
  await shows(page, `.level[data-level="castle-${number}"]`);
  await reaches(page, 'opening');
  await tap(page, [EMPTY_WALL]);
  await reaches(page, 'build');
  await shoot(page, `castle-${number}-empty`);
  await tap(page, taps);
  check(`Castle ${number} takes its parts with taps`, await shows(page, `.level[data-placement="${parts}"]`));
  await shoot(page, `castle-${number}-full`);
  await tap(page, [GO]);
  check(`Castle ${number} is won`, await reaches(page, 'ended'));
  await shows(page, '.arrow.onward');
  await shoot(page, `castle-${number}-ended`);
  await tap(page, [ARROW]);
  check(`Castle ${number} gives a face`, await shows(page, `.number.new.finished[data-number="${number}"] .face`));
  await winLevels(page, others);
};

export const harderLevelChecks = async (page: Page, url: string): Promise<void> => {
  await finishEasyLevels(page);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await shows(page, '.workshop');
  await tap(page, [CASTLE_DOOR]);
  await shows(page, '.place');
  await winLevels(page, HARDER_LEVELS);
};
