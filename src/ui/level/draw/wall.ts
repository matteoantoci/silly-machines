import { fillBox, type Brush } from './brush';
import { MORTAR, STONES, WOOD_SHADOW } from './colours';
import type { Piece } from '../../../model/level';

type Wall = Extract<Piece, { kind: 'wall' }>;
type Stone = Omit<Wall, 'kind'>;

const COURSE = 14;
const STONE = 26;
const JOINT = 1;
const SHINE = 'rgba(255,255,255,.28)';

const drawStone = (brush: Brush, { left, right, top, base }: Stone, colour: string): void => {
  const width = right - left - 2 * JOINT;
  const height = base - top - 2 * JOINT;
  fillBox(brush, { x: left + JOINT, y: top + JOINT, width, height, round: 3 }, colour);
  fillBox(
    brush,
    { x: left + JOINT + 2, y: top + JOINT + 1, width: Math.max(0, width - 4), height: 2, round: 1 },
    SHINE
  );
};

interface Split {
  readonly size: number;
  readonly shift: number;
}

const partsOf = (from: number, to: number, { size, shift }: Split): readonly (readonly [number, number])[] => {
  const count = Math.max(1, Math.round((to - from) / size));
  const inner = Array.from({ length: count }, (_, i) => from + ((i + shift) * (to - from)) / count);
  const edges = [...new Set([from, ...inner])];
  return edges.map((edge, i) => [edge, edges[i + 1] ?? to]);
};

const stonesOf = (wall: Wall): readonly Stone[] =>
  partsOf(wall.top, wall.base, { size: COURSE, shift: 0 }).flatMap(([top, base], row) =>
    partsOf(wall.left, wall.right, { size: STONE, shift: (row % 2) / 2 }).map(([left, right]) => ({
      left,
      right,
      top,
      base,
    }))
  );

export const drawWall = (brush: Brush, wall: Wall): void => {
  const { left, right, top, base } = wall;
  fillBox(brush, { x: left + 4, y: top + 5, width: right - left, height: base - top, round: 4 }, WOOD_SHADOW);
  fillBox(brush, { x: left, y: top, width: right - left, height: base - top, round: 4 }, MORTAR);
  for (const [i, stone] of stonesOf(wall).entries()) {
    drawStone(brush, stone, STONES[i % STONES.length] ?? STONES[0]);
  }
};
