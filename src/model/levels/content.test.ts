import { beforeAll, describe, expect, test } from 'vitest';
import { checkLevel, checkPlaces } from '../check';
import { startPhysics } from '../run';
import { LEVELS } from './index';

beforeAll(startPhysics);

describe('the content of the game', () => {
  test.each(LEVELS)('$id has no fault in any placement', { timeout: 30_000 }, (level) => {
    expect(checkLevel(level)).toEqual([]);
  });

  test('each complete place has a level with two solutions', () => {
    expect(checkPlaces(LEVELS)).toEqual([]);
  });
});
