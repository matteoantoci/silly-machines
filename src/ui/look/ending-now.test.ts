import { beforeAll, describe, expect, test } from 'vitest';
import { castle1 } from '../../model/levels/castle-1';
import { castle2 } from '../../model/levels/castle-2';
import { castle3 } from '../../model/levels/castle-3';
import { castle4 } from '../../model/levels/castle-4';
import { castle7 } from '../../model/levels/castle-7';
import { castle9 } from '../../model/levels/castle-9';
import { castle10 } from '../../model/levels/castle-10';
import { castle12 } from '../../model/levels/castle-12';
import { castle24 } from '../../model/levels/castle-24';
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

  test('the bath stands beside the king again', () => {
    expect(looksAt(castle9, -0.1, 1, 4)).toEqual([
      [false, null],
      [true, null],
      [false, null],
    ]);
  });

  test('the ghost holds the teddy bear from then on', () => {
    expect(looksAt(castle10, -0.1, 1, 4)).toEqual([
      [false, null],
      [true, null],
      [true, 'ghost-hug'],
    ]);
  });

  test.each([
    ['the dragon ate the marshmallow', castle7],
    ['the knight ate the sandwich', castle12],
  ])('%s', (_, level) => {
    expect(looksAt(level, -0.1, 1, 4)).toEqual([
      [false, null],
      [true, null],
      [true, null],
    ]);
  });

  test('the friends stay in the cake', () => {
    const won = run(castle24, castle24.solutions[0]!);

    expect(endingNow(castle24.ending, { run: won, t: won.endingAt! + 20 })).toMatchObject({
      isWishHidden: true,
      isOver: false,
    });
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
