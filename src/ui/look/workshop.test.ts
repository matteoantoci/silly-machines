import { describe, expect, test } from 'vitest';
import { STAGE } from '../../model/stage';
import { PROFESSOR } from './professor';
import { BED, doorAt, PROFESSOR_FOOT, type DoorPlace } from './workshop';

const SMALLEST_TARGET = 88;
const SIGN = { width: 244, height: 70, bottom: 115 } as const;
const COUNTS = [1, 2, 3, 4, 5] as const;

const doorsOf = (count: number): readonly DoorPlace[] =>
  Array.from({ length: count }, (_, index) => doorAt(index, count));

const leftOf = ({ x, width }: DoorPlace): number => x - width / 2;
const rightOf = ({ x, width }: DoorPlace): number => x + width / 2;
const areaOf = ({ width, height }: { width: number; height: number }): number => width * height;

describe.each(COUNTS)('the doors of %i places', (count) => {
  const doors = doorsOf(count);

  test('stand side by side, and right of the bed and the professor', () => {
    const edges = [
      BED.left + BED.width,
      PROFESSOR_FOOT.x + PROFESSOR.width / 2,
      ...doors.flatMap((door) => [leftOf(door), rightOf(door)]),
      STAGE.width,
    ];

    expect(edges).toEqual(edges.toSorted((one, other) => one - other));
  });

  test('are large enough to tap and leave the sign clear', () => {
    for (const door of doors) {
      expect(door.width).toBeGreaterThanOrEqual(SMALLEST_TARGET);
      expect(door.y - door.height / 2).toBeGreaterThan(SIGN.bottom);
      expect(door.y + door.height / 2).toBeLessThan(STAGE.height);
    }
  });
});

test('one door is the largest target of the room, near the middle', () => {
  const door = doorAt(0, 1);

  expect(areaOf(door)).toBeGreaterThan(1.5 * areaOf(SIGN));
  expect(Math.abs(door.x - STAGE.width / 2)).toBeLessThan(STAGE.width * 0.05);
});
