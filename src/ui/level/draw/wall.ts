import { fillBox, type Brush } from './brush';
import { MORTAR, STONES, WOOD_SHADOW } from './colours';
import type { Piece } from '../../../model/level';

type Span = readonly [number, number];
type Wall = Extract<Piece, { kind: 'wall' }>;

const COURSE = 14;
const STONE = 26;
const JOINT = 1;
const SHINE = 'rgba(255,255,255,.28)';

const drawStone = (brush: Brush, { left, right, top, base }: Wall, colour: string): void => {
  const width = right - left - 2 * JOINT;
  const height = base - top - 2 * JOINT;
  fillBox(brush, { x: left + JOINT, y: top + JOINT, width, height, round: 3 }, colour);
  fillBox(
    brush,
    { x: left + JOINT + 2, y: top + JOINT + 1, width: Math.max(0, width - 4), height: 2, round: 1 },
    SHINE
  );
};

const spansOf = ([from, to]: Span, count: number, shift = 0): readonly Span[] => {
  const size = (to - from) / count;
  const inner = Array.from({ length: count }, (_, i) => from + (i + shift) * size);
  const edges = [...new Set([from, ...inner, to])];
  return edges.slice(1).map((edge, i) => [edges[i] ?? from, edge]);
};

const stonesOf = ({ left, right, top, base }: Wall): readonly Wall[] => {
  const courses = Math.max(1, Math.round((base - top) / COURSE));
  const count = Math.max(1, Math.round((right - left) / STONE));
  return spansOf([top, base], courses).flatMap(([y, foot], row) =>
    spansOf([left, right], count, row % 2 === 0 ? 0 : 0.5).map(([x, end]): Wall => ({
      kind: 'wall',
      left: x,
      right: end,
      top: y,
      base: foot,
    }))
  );
};

export const drawWall = (brush: Brush, wall: Wall): void => {
  const { left, right, top, base } = wall;
  const size = { width: right - left, height: base - top, round: 4 };
  fillBox(brush, { x: left + 4, y: top + 5, ...size }, WOOD_SHADOW);
  fillBox(brush, { x: left, y: top, ...size }, MORTAR);
  for (const [i, stone] of stonesOf(wall).entries()) {
    drawStone(brush, stone, STONES[(i * 3) % STONES.length] ?? STONES[0]);
  }
};
