import { describe, expect, test } from 'vitest';
import { WISH_SECONDS } from '../../model/level-state';
import { LEVELS } from '../../model/levels';
import { BUTTON, DOMINO, MAT, PLANK, RAMP, TUB } from '../../model/piece-sizes';
import { GAP_BOX, STAGE } from '../../model/stage';
import { PART_DRAWINGS } from '../parts';
import { bubbleAt, PUFFS } from './bubble';
import { CART } from './index';
import { OPENINGS, openingId } from './openings';
import { WISHES } from './wishes';
import type { Level, Piece } from '../../model/level';

interface Area {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

const standing = (x: number, base: number, { width, height }: { width: number; height: number }): Area => ({
  left: x - width / 2,
  right: x + width / 2,
  top: base - height,
  bottom: base,
});

const AREAS: { readonly [Kind in Piece['kind']]: (piece: Extract<Piece, { kind: Kind }>) => readonly Area[] } = {
  ramp: ({ from, to }) => [
    {
      left: Math.min(from.x, to.x),
      right: Math.max(from.x, to.x),
      top: Math.min(from.y, to.y),
      bottom: Math.max(from.y, to.y) + RAMP,
    },
  ],
  shelf: ({ left, right, y }) => [{ left, right, top: y, bottom: y + PLANK }],
  wall: ({ left, right, top, base }) => [{ left, right, top, bottom: base }],
  button: ({ x, base }) => [
    { left: x + BUTTON.left, right: x + BUTTON.left + BUTTON.width, top: base - BUTTON.height, bottom: base },
  ],
  ball: ({ x, y, radius }) => [standing(x, y + radius, { width: 2 * radius, height: 2 * radius })],
  dominoes: ({ first, step, count, base }) =>
    Array.from({ length: count }, (_, i) => standing(first + i * step + DOMINO.width / 2, base, DOMINO)),
  cart: ({ x, base }) => [standing(x, base, CART)],
  tower: ({ x, base, top, left, right }) => [{ left: x + left, right: x + right, top, bottom: base }],
  wish: ({ id, x, base }) => [standing(x, base, WISHES[id])],
  tub: ({ left, right, base }) => [{ left, right, top: base - TUB.height, bottom: base }],
  mat: ({ x, base, width }) => [standing(x, base, { width, height: MAT })],
  part: ({ part, x, base }) => [standing(x, base, PART_DRAWINGS[part].look)],
  character: () => [],
  target: () => [],
};

const areaOf = <Kind extends Piece['kind']>(piece: Extract<Piece, { kind: Kind }>): readonly Area[] =>
  AREAS[piece.kind](piece);

const machineOf = ({ pieces, gaps }: Level): readonly Area[] => [
  ...pieces.flatMap((piece) => areaOf(piece)),
  ...gaps.map(({ x, base }) => standing(x, base, GAP_BOX)),
];

interface Puff {
  readonly x: number;
  readonly y: number;
  readonly radius: number;
}

const isCovered = ({ left, right, top, bottom }: Area, { x, y, radius }: Puff): boolean =>
  Math.hypot(x - Math.min(right, Math.max(left, x)), y - Math.min(bottom, Math.max(top, y))) < radius;

const isOffScreen = ({ x, y, radius }: Puff): boolean => x + radius > STAGE.width || y < radius;

const largeBubbleOf = ({ pieces }: Level): readonly Puff[] =>
  pieces
    .filter((piece) => piece.kind === 'character')
    .flatMap(({ x, base }) => {
      const bubble = bubbleAt({ x, y: base }, 1);
      return PUFFS.map(([right, down, radius]) => ({
        x: bubble.x + right * bubble.scale,
        y: bubble.y + down * bubble.scale,
        radius: radius * bubble.scale,
      }));
    });

describe.each(LEVELS)('the opening scene of $id', (level) => {
  test('moves the character from its still pose back to its still pose before the scene ends', () => {
    const { poses } = OPENINGS[openingId(level)]!;
    const times = poses.map(({ at }) => at);

    expect(poses[0]).toEqual({ at: 0 });
    expect(Object.keys(poses.at(-1)!)).toEqual(['at']);
    expect(times).toEqual(times.toSorted((one, two) => one - two));
    expect(times.at(-1)).toBeLessThanOrEqual(WISH_SECONDS);
  });

  test('never covers the machine with the large bubble, and keeps it on the screen', () => {
    const puffs = largeBubbleOf(level);
    const covered = machineOf(level).filter((area) => puffs.some((puff) => isCovered(area, puff)));

    expect(puffs).toHaveLength(PUFFS.length);
    expect(covered).toEqual([]);
    expect(puffs.filter(isOffScreen)).toEqual([]);
  });
});
