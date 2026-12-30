import { expect, test } from 'vitest';
import { checkPlaces } from '../check';
import { LEVELS } from './index';

test('each complete place has a level with two solutions', () => {
  expect(checkPlaces(LEVELS)).toEqual([]);
});

test('the levels have their numbers in order', () => {
  expect(LEVELS.map(({ id }) => id)).toEqual(LEVELS.map((_, i) => `castle-${i + 1}`));
});
