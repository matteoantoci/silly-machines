import { BLOW, TISSUE_AT } from '../../model/endings/dragon-sneeze';
import { LANTERN_GLOW } from '../../model/endings/ghost-lantern';
import { BALLOON_FLIGHT } from '../../model/endings/king-balloon';
import { OUT_OF_THE_STILL_PICTURE } from '../../model/endings/king-bath';
import type { ClipName, Period } from '../../model/ending';
import type { Point } from '../../model/level';

export type Shred = 'tissue' | 'soap';

export type Effect =
  | {
      readonly kind: 'burst';
      readonly at: number;
      readonly count: number;
      readonly shreds: readonly { readonly shape: Shred; readonly from: Point }[];
    }
  | { readonly kind: 'landing'; readonly at: number; readonly on: Point };

export interface Cell {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface ClipLook {
  readonly columns: number;
  readonly count: number;
  readonly cell: { readonly width: number; readonly height: number };
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
  readonly lift: (Period & { readonly height: number }) | null;
  readonly glow: Period | null;
  readonly away: Period | null;
  readonly wish: 'seen' | 'hidden during' | 'hidden from then on' | 'kept in the clip';
  readonly after: string | null;
  readonly effects: readonly Effect[];
}

export const cellsOf = ({ columns, count, cell: { width, height } }: ClipLook): readonly Cell[] =>
  Array.from({ length: count }, (_, i) => ({
    x: (i % columns) * width,
    y: Math.floor(i / columns) * height,
    width,
    height,
  }));

const SNOUT = { x: -74, y: -78 } as const;
const HEAD = { x: 0, y: -160 } as const;

export const CLIPS: Readonly<Record<ClipName, ClipLook>> = {
  'dragon-sneeze': {
    columns: 7,
    count: 49,
    cell: { width: 466, height: 446 },
    left: -87.19,
    top: -150.72,
    width: 157.62,
    height: 151.12,
    lift: null,
    glow: null,
    away: null,
    wish: 'seen',
    after: null,
    effects: [
      { kind: 'landing', at: TISSUE_AT, on: { x: -46, y: -92 } },
      {
        kind: 'burst',
        at: BLOW,
        count: 46,
        shreds: [
          { shape: 'tissue', from: HEAD },
          { shape: 'soap', from: SNOUT },
          { shape: 'soap', from: SNOUT },
        ],
      },
    ],
  },
  'king-trousers': {
    columns: 7,
    count: 40,
    cell: { width: 538, height: 563 },
    left: -107.52,
    top: -189.04,
    width: 182,
    height: 190.67,
    lift: { ...BALLOON_FLIGHT, height: 26 },
    glow: null,
    away: null,
    wish: 'hidden from then on',
    after: 'king-dressed',
    effects: [],
  },
  'ghost-lamp': {
    columns: 7,
    count: 42,
    cell: { width: 544, height: 470 },
    left: -105.35,
    top: -158.71,
    width: 184.17,
    height: 159.25,
    lift: null,
    glow: LANTERN_GLOW,
    away: null,
    wish: 'hidden during',
    after: null,
    effects: [],
  },
  'knight-oil': {
    columns: 7,
    count: 45,
    cell: { width: 506, height: 526 },
    left: -106.44,
    top: -176.04,
    width: 171.17,
    height: 178.21,
    lift: null,
    glow: null,
    away: null,
    wish: 'hidden during',
    after: 'knight-clean',
    effects: [],
  },
  'king-bath': {
    columns: 5,
    count: 31,
    cell: { width: 725, height: 621 },
    left: -183.6,
    top: -209.28,
    width: 245.88,
    height: 210.57,
    lift: null,
    glow: null,
    away: OUT_OF_THE_STILL_PICTURE,
    wish: 'hidden during',
    after: null,
    effects: [],
  },
  'ghost-teddy': {
    columns: 7,
    count: 39,
    cell: { width: 458, height: 657 },
    left: -97.58,
    top: -220.2,
    width: 155.36,
    height: 222.77,
    lift: null,
    glow: null,
    away: null,
    wish: 'hidden from then on',
    after: 'ghost-hug',
    effects: [],
  },
  'dragon-cake': {
    columns: 7,
    count: 43,
    cell: { width: 608, height: 382 },
    left: -150.08,
    top: -136.36,
    width: 219.56,
    height: 138.09,
    lift: null,
    glow: null,
    away: null,
    wish: 'kept in the clip',
    after: null,
    effects: [],
  },
  'dragon-marshmallow': {
    columns: 7,
    count: 29,
    cell: { width: 542, height: 405 },
    left: -104.54,
    top: -135.96,
    width: 183.62,
    height: 137.04,
    lift: null,
    glow: null,
    away: null,
    wish: 'hidden from then on',
    after: null,
    effects: [],
  },
  'knight-sandwich': {
    columns: 7,
    count: 34,
    cell: { width: 525, height: 461 },
    left: -106.3,
    top: -154.92,
    width: 177.67,
    height: 156.0,
    lift: null,
    glow: null,
    away: null,
    wish: 'hidden from then on',
    after: null,
    effects: [],
  },
};
