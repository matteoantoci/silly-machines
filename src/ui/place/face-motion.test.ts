import { describe, expect, test } from 'vitest';
import { LEVELS_PER_PLACE } from '../../model/level';
import { faceTurnAt } from './face-motion';

const FRAMES_PER_SECOND = 60;
const SECONDS = 80;

const framesOf = (count: number) =>
  Array.from({ length: SECONDS * FRAMES_PER_SECOND }, (_, i) => faceTurnAt(i / FRAMES_PER_SECOND, count));

type Frame = ReturnType<typeof faceTurnAt>;

const isMoving = ({ eyes }: Frame): boolean => [eyes.lids, eyes.gaze.x].some((value) => value !== 0);

const eyesAtTheChanges = (frames: readonly Frame[]): readonly Frame['eyes'][] =>
  frames.slice(1).flatMap((frame, i) => {
    const before = frames[i]!;
    return before.face === frame.face ? [] : [before.eyes, frame.eyes];
  });

const byNumber = (one: number | null, other: number | null): number => Number(one) - Number(other);

describe.each([1, 2, 5, LEVELS_PER_PLACE])('with %i finished faces', (count) => {
  const frames = framesOf(count);

  test('each face gets its turn, and no other face', () => {
    const moved = new Set(frames.filter(isMoving).map(({ face }) => face));

    expect([...moved].toSorted(byNumber)).toEqual(Array.from({ length: count }, (_, face) => face));
  });

  test('a face looks ahead when its turn starts and when it ends', () => {
    const changes = eyesAtTheChanges(frames);

    expect(changes.length).toBeGreaterThan(0);
    for (const { gaze, lids } of changes) {
      expect(gaze.x).toBeCloseTo(0, 1);
      expect(lids).toBeLessThan(0.2);
    }
  });

  test('the faces rest for most of the time', () => {
    expect(frames.filter(isMoving).length).toBeLessThan(frames.length / 2);
  });
});

test('nobody moves when no level is finished', () => {
  expect(framesOf(0).filter(({ face }) => face !== null)).toEqual([]);
  expect(framesOf(0).filter(isMoving)).toEqual([]);
});
