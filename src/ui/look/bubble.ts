import type { Point } from '../../model/level';

export const PUFFS = [
  [-24, 4, 19],
  [-10, -12, 20],
  [13, -13, 21],
  [26, 3, 18],
  [8, 13, 19],
  [-12, 13, 18],
  [-6, 45, 6],
  [-14, 59, 4],
] as const;

const FROM_FOOT = { x: 18, y: -246 } as const;
const LARGE = { scale: 1.6, right: -9, down: -4 } as const;

export interface BubblePose extends Point {
  readonly scale: number;
}

export const bubbleAt = (foot: Point, growth: number): BubblePose => ({
  x: foot.x + FROM_FOOT.x + LARGE.right * growth,
  y: foot.y + FROM_FOOT.y + LARGE.down * growth,
  scale: 1 + (LARGE.scale - 1) * growth,
});
