import { beforeAll, describe, expect, test } from 'vitest';
import { checkLevel } from '../check';
import { startPhysics } from '../run';
import { LEVELS } from './index';
import type { LevelId } from '../level';

const SENSITIVE: ReadonlySet<LevelId> = new Set(['castle-11']);
const SLOW_COMPUTER = 60_000;

export const checkContent = (first: number, last: number): void => {
  beforeAll(startPhysics);

  describe('the content of the game', () => {
    test.each(LEVELS.slice(first - 1, last))(
      '$id has no fault in any placement',
      { timeout: SLOW_COMPUTER },
      (level) => {
        expect(checkLevel(level, { isSensitive: SENSITIVE.has(level.id) })).toEqual([]);
      }
    );
  });
};
