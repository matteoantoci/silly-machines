import { beforeAll, describe, expect, test } from 'vitest';
import { castle1 } from '../../model/levels/castle-1';
import { castle2 } from '../../model/levels/castle-2';
import { castle3 } from '../../model/levels/castle-3';
import { castle4 } from '../../model/levels/castle-4';
import { run, startPhysics } from '../../model/run';
import { endingNow } from './ending-now';
import type { Level } from '../../model/level';

const looksAt = (level: Level, ...times: readonly number[]) => {
  const won = run(level, level.solutions[0]!);
  return times.map((seconds) => {
    const { isWishHidden, stillAfter } = endingNow(level.ending, { run: won, t: won.endingAt! + seconds });
    return [isWishHidden, stillAfter];
  });
};

beforeAll(startPhysics);

describe('the wish and the still picture before, in and after the ending', () => {
  test('the king wears the trousers from then on', () => {
    expect(looksAt(castle1, -0.1, 1, 4)).toEqual([
      [false, null],
      [true, null],
      [true, 'king-dressed'],
    ]);
  });

  test('the ghost puts the lamp down again', () => {
    expect(looksAt(castle2, -0.1, 1, 4)).toEqual([
      [false, null],
      [true, null],
      [false, null],
    ]);
  });

  test('the dragon keeps the tissues on its head', () => {
    expect(looksAt(castle3, -0.1, 1, 4)).toEqual([
      [false, null],
      [false, null],
      [false, null],
    ]);
  });

  test('the knight has no rust after the oil', () => {
    expect(looksAt(castle4, -0.1, 1, 4)).toEqual([
      [false, null],
      [true, null],
      [false, 'knight-clean'],
    ]);
  });

  test('nothing is hidden before a run', () => {
    expect(endingNow(castle1.ending, null)).toEqual({
      seconds: null,
      isOver: false,
      isWishHidden: false,
      stillAfter: null,
    });
  });
});
