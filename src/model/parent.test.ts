import { expect, test } from 'vitest';
import { isParentAnswer, parentProblem, type ParentProblem } from './parent';

const SEEDS = Array.from({ length: 500 }, (_, i) => i * 7919);

test('the factors go from 3 to 9', () => {
  const factors = SEEDS.flatMap((seed) => {
    const { left, right } = parentProblem(seed, null);
    return [left, right];
  });

  expect(new Set(factors)).toEqual(new Set([3, 4, 5, 6, 7, 8, 9]));
});

test('each of the 49 problems can come', () => {
  const problems = SEEDS.map((seed) => parentProblem(seed, null)).map(({ left, right }) => `${left} × ${right}`);

  expect(new Set(problems).size).toBe(49);
});

test('the last problem never comes again', () => {
  const last: ParentProblem = { left: 7, right: 8 };
  const problems = SEEDS.map((seed) => parentProblem(seed, last));

  expect(problems).not.toContainEqual(last);
});

test('only the product is the answer', () => {
  const problem: ParentProblem = { left: 7, right: 8 };

  expect([56, 54, 15, 0].map((answer) => isParentAnswer(problem, answer))).toEqual([true, false, false, false]);
});
