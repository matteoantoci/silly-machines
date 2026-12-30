import { setTimeout as wait } from 'node:timers/promises';
import { LEVELS_PER_PAGE } from '../src/model/level.ts';
import { LEVELS } from '../src/model/levels/index.ts';
import { GO } from '../src/model/stage.ts';
import { check, count, finishedLook, LONGEST_POP, missingPictures, reaches, shoot, shows, tap } from './smoke-page.ts';
import {
  ARROW,
  BACK,
  castleLevel,
  EMPTY_WALL,
  numberAt,
  solutionOf,
  tapsFor,
  TO_PAGE_1,
  TO_PAGE_2,
} from './smoke-points.ts';
import { finishLevels, openCastle } from './smoke-progress.ts';
import type { Page } from 'puppeteer-core';

const BACKGROUND = ':is(.outside, .sky, .flag)';
const ARROW_TO = { 1: TO_PAGE_1, 2: TO_PAGE_2 } as const;

type PageNumber = keyof typeof ARROW_TO;

const pageOf = (number: PageNumber): string => `.place[data-page="${number}"]`;

const numbersOn = async (page: Page): Promise<string> =>
  page.$$eval('.number', (numbers) => numbers.map((number) => number.getAttribute('data-number')).join(' '));

const numbersFrom = (first: number): string => Array.from({ length: LEVELS_PER_PAGE }, (_, i) => first + i).join(' ');

const markTheBackground = async (page: Page): Promise<number> =>
  page.$$eval(BACKGROUND, (layers) => {
    for (const layer of layers) {
      layer.setAttribute('data-marked', '');
    }
    return layers.length;
  });

const turnTo = async (page: Page, number: PageNumber): Promise<void> => {
  const layers = await markTheBackground(page);
  const missing = await missingPictures(page, pageOf(number), async () => tap(page, [ARROW_TO[number]]));
  check(`the arrow leads to page ${number}`, await shows(page, pageOf(number)));
  check(`page ${number} opens with all its pictures`, missing === 0, `${missing} missing`);
  const kept = await count(page, `${BACKGROUND}[data-marked]`);
  check(`the background stays at the change to page ${number}`, kept === layers, `${kept} of ${layers}`);
  const numbers = await numbersOn(page);
  check(`page ${number} shows its 12 numbers`, numbers === numbersFrom((number - 1) * LEVELS_PER_PAGE + 1), numbers);
};

const openAndLeave = async (page: Page, number: number): Promise<void> => {
  await tap(page, [numberAt(number)]);
  check(`Castle ${number} opens from page 2`, await shows(page, `.level[data-level="castle-${number}"]`));
  await tap(page, [BACK]);
  check(`the way back from Castle ${number} shows page 2`, await shows(page, pageOf(2)));
};

const winCastle12 = async (page: Page): Promise<void> => {
  const level = castleLevel(12);
  await tap(page, [numberAt(12)]);
  await shows(page, '.level[data-phase]');
  await reaches(page, 'opening');
  await tap(page, [EMPTY_WALL]);
  await reaches(page, 'build');
  await tap(page, [...tapsFor(level, solutionOf(level)), GO]);
  await reaches(page, 'ended');
  await shows(page, '.arrow.onward');
  await tap(page, [ARROW]);
  check('page 1 shows the new window of Castle 12', await shows(page, `${pageOf(1)} ${finishedLook(12, '.new')}`));
};

export const secondPageChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, LEVELS_PER_PAGE - 1);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openCastle(page);
  check('there is no second page before Castle 12 is won', (await count(page, '.page-arrow')) === 0);
  await winCastle12(page);
  check('the arrow to page 2 pulses after Castle 12', await shows(page, '.page-arrow.right.pulses'));
  await wait(LONGEST_POP);
  await shoot(page, 'page-1');
  await turnTo(page, 2);
  check('Castle 13 pulses', await shows(page, '.number.open.next[data-number="13"]'));
  await shoot(page, 'page-2');
  await openAndLeave(page, 13);
  await turnTo(page, 1);
  check('a window is new only once', (await count(page, '.number.new')) === 0);
  await tap(page, [BACK]);
  check('the crown stays when page 2 has open levels', await shows(page, '.door[data-place="castle"] .crown'));
  await openCastle(page);
  check('the Castle opens on the page of the next level', await shows(page, pageOf(2)));
};

export const allFinishedChecks = async (page: Page, url: string): Promise<void> => {
  await finishLevels(page, LEVELS.length);
  await page.goto(url, { waitUntil: 'networkidle2' });
  await openCastle(page);
  check('a finished Castle opens on page 1', await shows(page, pageOf(1)));
  check('no arrow pulses in a finished Castle', (await count(page, '.page-arrow:not(.pulses)')) === 1);
  await turnTo(page, 2);
  await openAndLeave(page, 14);
};
