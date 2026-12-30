import { describe, expect, test } from 'vitest';
import { sampleLevel } from './check/sample-level';
import {
  hasNext,
  levelButtons,
  openingPage,
  pagesOf,
  placeProgress,
  placesOf,
  type LastPlay,
  type LevelPage,
} from './level-buttons';
import type { Level, LevelId } from './level';

const levelsOf = (...ids: readonly LevelId[]): readonly Level[] =>
  ids.map((id) => Object.assign({}, sampleLevel, { id }));

const CASTLE = levelsOf('castle-1', 'castle-2', 'castle-3');

const look = (levels: readonly Level[], finished: readonly LevelId[]): string =>
  levelButtons(levels, 'castle', finished)
    .map(({ number, state, isNext }) => (state === 'locked' ? '' : `${number} ${state}${isNext ? ' next' : ''}`))
    .filter((text) => text !== '')
    .join(', ');

describe('the level buttons of a place', () => {
  test('are 24, and a level that does not exist is locked', () => {
    const buttons = levelButtons(levelsOf('castle-3'), 'castle', []);

    expect(buttons.map(({ number }) => number)).toEqual(Array.from({ length: 24 }, (_, i) => i + 1));
    expect(buttons.filter(({ level }) => level !== null).map(({ number }) => number)).toEqual([3]);
  });

  test('open the first level that exists', () => {
    expect(look(CASTLE, [])).toBe('1 open next');
    expect(look(levelsOf('castle-3'), [])).toBe('3 open next');
  });

  test('open the next level when one is finished', () => {
    expect(look(CASTLE, ['castle-1'])).toBe('1 finished, 2 open next');
    expect(look(CASTLE, ['castle-1', 'castle-2'])).toBe('1 finished, 2 finished, 3 open next');
  });

  test('open the next level that exists when numbers are missing', () => {
    expect(look(levelsOf('castle-3', 'castle-6', 'castle-7'), ['castle-3'])).toBe('3 finished, 6 open next');
  });

  test('have no next level after the last one', () => {
    expect(look(levelsOf('castle-3'), ['castle-3'])).toBe('3 finished');
  });

  test('keep a finished level open when an earlier level is new, and only the first open level is next', () => {
    const levels = levelsOf('castle-1', 'castle-2', 'castle-3', 'castle-4');

    expect(look(levels, ['castle-3'])).toBe('1 open next, 3 finished, 4 open');
  });

  test('ignore the levels of another place', () => {
    expect(look(levelsOf('farm-1', 'castle-2'), ['farm-1'])).toBe('2 open next');
  });
});

const castleIds = (count: number): readonly LevelId[] =>
  Array.from({ length: count }, (_, i): LevelId => `castle-${i + 1}`);

const pagesAfter = (made: number, ...finished: readonly LevelId[]): readonly LevelPage[] =>
  pagesOf(levelButtons(levelsOf(...castleIds(made)), 'castle', finished));

const spans = (pages: readonly LevelPage[]): readonly string[] =>
  pages.map((page) => `${page.at(0)?.number}-${page.at(-1)?.number}`);

const opensOn = (finished: number, lastPlay: Partial<LastPlay> = {}): number =>
  openingPage(pagesAfter(24, ...castleIds(finished)), { won: null, lastPlayed: null, ...lastPlay }) + 1;

const isCastleFinished = (made: number, finished: number): boolean | undefined =>
  placeProgress(levelsOf(...castleIds(made)), castleIds(finished)).at(0)?.isFinished;

describe('the pages of a place', () => {
  test('are one page until a level of the second page is open or finished', () => {
    expect(spans(pagesAfter(24))).toEqual(['1-12']);
    expect(spans(pagesAfter(24, ...castleIds(11)))).toEqual(['1-12']);
    expect(spans(pagesAfter(24, ...castleIds(12)))).toEqual(['1-12', '13-24']);
    expect(spans(pagesAfter(24, 'castle-20'))).toEqual(['1-12', '13-24']);
  });

  test('are one page when the place has no level of the second page', () => {
    expect(spans(pagesAfter(12, ...castleIds(12)))).toEqual(['1-12']);
  });

  test('know which of them has the next level', () => {
    expect(pagesAfter(24, ...castleIds(12)).map(hasNext)).toEqual([false, true]);
    expect(pagesAfter(24, 'castle-20').map(hasNext)).toEqual([true, false]);
    expect(pagesAfter(24, ...castleIds(24)).map(hasNext)).toEqual([false, false]);
  });
});

describe('the place opens on the page', () => {
  test('of the next open level', () => {
    expect(opensOn(0)).toBe(1);
    expect(opensOn(12)).toBe(2);
    expect(opensOn(15, { lastPlayed: 'castle-3' })).toBe(2);
  });

  test('of the level that she just won', () => {
    expect(opensOn(12, { won: 'castle-12', lastPlayed: 'castle-12' })).toBe(1);
    expect(opensOn(13, { won: 'castle-13', lastPlayed: 'castle-13' })).toBe(2);
  });

  test('of the last played level when all are finished, or the first page', () => {
    expect(opensOn(24, { lastPlayed: 'castle-14' })).toBe(2);
    expect(opensOn(24, { lastPlayed: 'castle-4' })).toBe(1);
    expect(opensOn(24)).toBe(1);
  });

  test('of the next open level when she won a level of another place', () => {
    expect(opensOn(12, { won: 'farm-1', lastPlayed: 'farm-1' })).toBe(2);
  });
});

test('a place stays finished when its second page has open levels', () => {
  expect(isCastleFinished(24, 11)).toBe(false);
  expect(isCastleFinished(24, 12)).toBe(true);
  expect(isCastleFinished(24, 13)).toBe(true);
});

test('a place is finished when each of its own levels is finished', () => {
  const levels = levelsOf('castle-1', 'castle-2', 'sea-1');
  const finishedPlaces = (...finished: readonly LevelId[]): readonly string[] =>
    placeProgress(levels, finished)
      .filter(({ isFinished }) => isFinished)
      .map(({ place }) => place);

  expect(finishedPlaces()).toEqual([]);
  expect(finishedPlaces('castle-1', 'sea-1')).toEqual(['sea']);
  expect(finishedPlaces('castle-2', 'castle-1')).toEqual(['castle']);
});

test('only a place with a level exists, in the order of the doors', () => {
  expect(placesOf(levelsOf('sea-1', 'castle-3', 'castle-4'))).toEqual(['castle', 'sea']);
});
