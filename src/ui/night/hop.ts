import type { Point } from '../../model/level';

interface Hop {
  readonly from: Point;
  readonly to: Point;
  readonly height: number;
}

export const hop = ({ from, to, height }: Hop, share: number): Point => ({
  x: from.x + (to.x - from.x) * share,
  y: from.y + (to.y - from.y) * share - height * 4 * share * (1 - share),
});

export const shareOf = (t: number, from: number, until: number): number =>
  Math.min(1, Math.max(0, (t - from) / (until - from)));

export const bounce = (since: number, size: number): number =>
  since < 0 ? 0 : size * Math.exp(-since * 9) * Math.cos(since * 24);
