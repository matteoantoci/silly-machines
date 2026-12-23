import { setTimeout as wait } from 'node:timers/promises';
import { GO } from '../src/model/stage.ts';
import { check, reaches, read, shoot, tap } from './smoke-page.ts';
import { CASTLE_3, EMPTY_WALL, gapAt } from './smoke-points.ts';
import type { Point } from '../src/model/level.ts';
import type { Page } from 'puppeteer-core';

interface Area extends Point {
  readonly width: number;
  readonly height: number;
}

const DRAGON: Point = { x: 750, y: 280 };
const AREAS = [
  { name: 'go', x: 45, y: 255, width: 106, height: 106 },
  { name: 'gap 0', x: 152, y: 158, width: 112, height: 80 },
  { name: 'gap 1', x: 366, y: 154, width: 116, height: 80 },
  { name: 'gap 2', x: 504, y: 256, width: 90, height: 80 },
] as const;
const MACHINE: Area = { x: 0, y: 0, width: 680, height: 340 };
const PLATE_EDGES: readonly Area[] = [262, 370, 478].map((x) => ({ x: x + 6, y: 262, width: 8, height: 8 }));
const LOOKS = [1, 2, 3, 4] as const;
const EDGE_NOISE = 40;
const HINT_WAIT = 9500;
const OPENING_MOMENTS = [250, 800, 450] as const;

const inTurn = async <Item, Result>(
  [item, ...others]: readonly Item[],
  use: (item: Item) => Promise<Result>
): Promise<readonly Result[]> => (item === undefined ? [] : [await use(item), ...(await inTurn(others, use))]);

const pictureOf = async (page: Page, { x, y, width, height }: Area): Promise<string> =>
  page.screenshot({ clip: { x, y, width, height }, encoding: 'base64' });

const isSame = async (page: Page, one: string, two: string): Promise<boolean> =>
  page.evaluate(
    async (pictures, noise) => {
      const [first, second] = await Promise.all(
        pictures.map(async (picture) => {
          const image = new Image();
          image.src = `data:image/png;base64,${picture}`;
          await image.decode();
          const canvas = new OffscreenCanvas(image.width, image.height);
          const context = canvas.getContext('2d');
          context?.drawImage(image, 0, 0);
          return context?.getImageData(0, 0, image.width, image.height).data;
        })
      );
      return first?.every((value, i) => Math.abs(value - (second?.[i] ?? 0)) <= noise) ?? false;
    },
    [one, two],
    EDGE_NOISE
  );

const movingAreas = async (page: Page): Promise<string> => {
  const [first = [], ...later] = await inTurn(LOOKS, async () => {
    await wait(150);
    return inTurn(AREAS, async (area) => pictureOf(page, area));
  });
  const moving = await inTurn([...AREAS.entries()], async ([i, { name }]) => {
    const same = await inTurn(later, async (pictures) => isSame(page, first[i] ?? '', pictures[i] ?? ''));
    return same.includes(false) ? name : '';
  });
  return moving.filter((name) => name !== '').join(', ');
};

const onlyPulse = async (page: Page, name: string, expected: string): Promise<void> => {
  const moving = await movingAreas(page);
  check(name, moving === expected, moving);
};

export const openingChecks = async (page: Page): Promise<void> => {
  check('the level starts with its opening scene', await reaches(page, 'opening'));
  check('the opening scene ends by itself', await reaches(page, 'build'));
  await onlyPulse(page, 'nothing pulses at the start', '');
  const machine = await pictureOf(page, MACHINE);
  await tap(page, [DRAGON]);
  check('a tap on the character shows its wish again', (await read(page, 'phase')) === 'opening');
  const machines = await inTurn(OPENING_MOMENTS, async (pause) => {
    await wait(pause);
    await shoot(page, `opening-${pause}`);
    return pictureOf(page, MACHINE);
  });
  const same = await inTurn(machines, async (each) => isSame(page, machine, each));
  check('the opening scene never covers the machine', !same.includes(false));
  await reaches(page, 'build');
  await tap(page, [DRAGON]);
  await wait(300);
  await tap(page, [GO]);
  check('a tap skips the opening scene and does nothing else', (await read(page, 'phase')) === 'build');
  await wait(HINT_WAIT);
  await onlyPulse(page, 'after a quiet time only the first empty gap pulses', 'gap 0');
  await wait(650);
  await shoot(page, 'pulse-empty-gap');
  await tap(page, [EMPTY_WALL]);
  await onlyPulse(page, 'a touch ends that pulse', '');
};

export const stopChecks = async (page: Page): Promise<void> => {
  await onlyPulse(page, 'after a wrong part only the stop pulses', 'gap 1');
  await tap(page, [gapAt(CASTLE_3, 1)]);
  await wait(400);
  const edges = await inTurn(PLATE_EDGES, async (edge) => pictureOf(page, edge));
  const [cheese = '', fan = '', cushion = ''] = edges;
  const isMarked = !(await isSame(page, cheese, cushion)) || (await isSame(page, cheese, fan));
  check('no part is marked in the menu of the stop', !isMarked);
  await shoot(page, 'menu-of-the-stop');
  await tap(page, [EMPTY_WALL]);
  await onlyPulse(page, 'after its menu closes only the stop pulses', 'gap 1');
  await shoot(page, 'pulse-filled-stop');
};

export const goChecks = async (page: Page): Promise<void> => {
  await onlyPulse(page, 'only go pulses when the last gap is filled', 'go');
  await shoot(page, 'pulse-go');
};
