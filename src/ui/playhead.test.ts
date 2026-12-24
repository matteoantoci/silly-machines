import { expect, test } from 'vitest';
import { LONGEST_WAIT, moveOn, START, type Pause } from './playhead';

const STEP = 1 / 60;

const never = (at: number): Pause => ({ at, isOver: () => false });

const timeAfter = (seconds: number, pauses: readonly Pause[]): number =>
  Array.from({ length: Math.round(seconds / STEP) }).reduce<typeof START>((head) => moveOn(head, STEP, pauses), START)
    .time;

test('a scene waits at the start of a clip that still loads, and goes on when it is there', () => {
  let isLoaded = false;
  const pauses = [{ at: 1, isOver: () => isLoaded }];
  let head = START;
  const play = (seconds: number): void => {
    for (let t = 0; t < seconds; t += STEP) {
      head = moveOn(head, STEP, pauses);
    }
  };

  play(2);
  expect(head.time).toBe(1);

  isLoaded = true;
  play(1);
  expect(head.time).toBeCloseTo(2, 1);
});

test('a scene goes on after the longest wait, also when no clip ever loads', () => {
  expect(timeAfter(LONGEST_WAIT + 8, [never(0), never(4)])).toBeCloseTo(8, 1);
});
