import { describe, expect, test } from 'vitest';
import { sampleLevel } from './check/sample-level';
import { levelButtons, placeProgress, placesOf } from './level-buttons';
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
  test('are 12, and a level that does not exist is locked', () => {
    const buttons = levelButtons(levelsOf('castle-3'), 'castle', []);

    expect(buttons.map(({ number }) => number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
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
