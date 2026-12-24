import { beforeAll, describe, expect, test } from 'vitest';
import { checkLevel, checkPlaces } from '../check';
import { startPhysics } from '../run';
import { LEVELS } from './index';
import type { LevelId } from '../level';

const SENSITIVE: ReadonlySet<LevelId> = new Set(['castle-11']);

beforeAll(startPhysics);

describe('the content of the game', () => {
  test.each(LEVELS)('$id has no fault in any placement', { timeout: 30_000 }, (level) => {
    expect(checkLevel(level, { isSensitive: SENSITIVE.has(level.id) })).toEqual([]);
  });

  test('each complete place has a level with two solutions', () => {
    expect(checkPlaces(LEVELS)).toEqual([]);
  });
});
