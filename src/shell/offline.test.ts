import { afterEach, expect, test, vi } from 'vitest';
import { readOfflineState, watchOfflineState, type Phone } from './offline';

const ENGINE = 'https://games/silly/assets/engine-a1.js';
const LISTED = ['https://games/silly/index.html?__WB_REVISION__=2', ENGINE];
const WITH_AN_OLD_PAGE = ['https://games/silly/index.html?__WB_REVISION__=1', ENGINE];

const phone = (change: Partial<Phone>): Phone => ({
  worker: () => Promise.resolve('active' as const),
  listed: () => Promise.resolve(LISTED),
  cached: () => Promise.resolve(LISTED),
  ...change,
});

test('every listed file in the cache is complete, also beside the files of other games', async () => {
  const state = await readOfflineState(
    phone({ cached: () => Promise.resolve(['https://games/other/index.html', ...LISTED]) })
  );

  expect(state).toEqual({ kind: 'complete', files: 2 });
});

test('an old revision of a file is a missing file', async () => {
  const state = await readOfflineState(phone({ cached: () => Promise.resolve(WITH_AN_OLD_PAGE) }));

  expect(state).toEqual({ kind: 'not-complete', missing: 1, files: 2 });
});

test('all files with a service worker that still starts are not complete', async () => {
  const state = await readOfflineState(phone({ worker: () => Promise.resolve('starting' as const) }));

  expect(state).toEqual({ kind: 'not-complete', missing: 0, files: 2 });
});

test('no service worker is not stored, also when old files are in the cache', async () => {
  expect(await readOfflineState(phone({ worker: () => Promise.resolve('none' as const) }))).toEqual({
    kind: 'not-stored',
  });
});

test.each([
  ['cannot be read', () => Promise.reject(new Error('no network'))],
  ['is empty', () => Promise.resolve([])],
])('a list that %s is never complete', async (_, listed) => {
  expect(await readOfflineState(phone({ listed }))).toEqual({ kind: 'no-list' });
});

afterEach(() => vi.useRealTimers());

test('a cache that cannot be read is reported, and the next check shows the state', async () => {
  vi.useFakeTimers();
  const report = vi.fn<(error: unknown) => void>();
  const failure = new Error('refused');
  const cached = vi.fn<Phone['cached']>(() => Promise.resolve(LISTED)).mockRejectedValueOnce(failure);
  const kinds: string[] = [];
  const stop = watchOfflineState(({ kind }) => kinds.push(kind), phone({ cached }), report);
  await vi.advanceTimersByTimeAsync(0);
  expect(kinds).toEqual(['not-readable']);
  expect(report).toHaveBeenCalledWith(failure);
  await vi.advanceTimersByTimeAsync(2000);
  stop();

  expect(kinds).toEqual(['not-readable', 'complete']);
});
