import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { withPage } from './chrome.ts';
import { withServer } from './server.ts';
import type { Page } from 'puppeteer-core';

const FOLDER = join('.scratch', 'pictures');
const SHARPNESS = 2;
const USAGE = `pnpm pictures <level> [<parts>] [--every <seconds>] [--at <seconds>,<seconds>]
  pnpm pictures castle-7                              the solutions, and each run with one other part
  pnpm pictures castle-7 cushion,cheese,fan           one run
  pnpm pictures castle-7 cushion,-,fan --at 1.5,2     single pictures at full size
  pnpm pictures castle-1 --opening                    the opening scene
  pnpm pictures castle-7 -- -,-,fan                   put "--" before parts that start with an empty gap`;

interface Order {
  readonly level: string;
  readonly placement: string | undefined;
  readonly every: number;
  readonly at: readonly number[];
  readonly isOpening: boolean;
}

interface Moment {
  readonly placement: string;
  readonly t: number;
}

const readOrder = (): Order => {
  const { values, positionals } = parseArgs({
    args: process.argv.slice(2),
    allowPositionals: true,
    options: {
      every: { type: 'string', default: '0.5' },
      at: { type: 'string' },
      opening: { type: 'boolean', default: false },
    },
  });
  const [level, placement] = positionals;
  const every = Number(values.every);
  const at = values.at === undefined ? [] : values.at.split(',').map(Number);
  if (level === undefined || !(every > 0) || !at.every(Number.isFinite)) {
    throw new Error(USAGE);
  }
  return { level, placement, every, at, isOpening: values.opening };
};

const save = async (name: string, picture = ''): Promise<void> => {
  const path = join(FOLDER, `${name}.png`);
  await writeFile(path, Buffer.from(picture.slice(picture.indexOf(',') + 1), 'base64'));
  console.log(path);
};

const takeSheet = async (page: Page, { level, every }: Order, placement: string): Promise<void> =>
  save(
    join(level, placement),
    await page.evaluate(async (...run) => window.maker?.sheet(...run), level, placement, every)
  );

const takeMoment = async (page: Page, { level }: Order, { placement, t }: Moment): Promise<void> =>
  save(
    join(level, `${placement} ${t.toFixed(2)}s`),
    await page.evaluate(async (...run) => window.maker?.moment(...run), level, placement, t)
  );

const takeRuns = async (page: Page, order: Order, [placement, ...others]: readonly string[]): Promise<void> => {
  if (placement === undefined) {
    return;
  }
  await (order.at.length === 0
    ? takeSheet(page, order, placement)
    : Promise.all(order.at.map(async (t) => takeMoment(page, order, { placement, t }))));
  await takeRuns(page, order, others);
};

const takePictures = async (page: Page, order: Order, url: string): Promise<void> => {
  await page.goto(`${url}scripts/pictures/index.html`);
  await page.waitForFunction(() => window.maker !== undefined);
  if (order.isOpening) {
    await save(
      join(order.level, 'opening'),
      await page.evaluate(async (level, every) => window.maker?.opening(level, every), order.level, order.every)
    );
    return;
  }
  const all = await page.evaluate((level) => window.maker?.placements(level) ?? [], order.level);
  await takeRuns(page, order, order.placement === undefined ? all : [order.placement]);
};

const order = readOrder();
await mkdir(join(FOLDER, order.level), { recursive: true });
await withServer('pictures', async (url) => withPage(SHARPNESS, async (page) => takePictures(page, order, url)));
