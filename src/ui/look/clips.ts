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

interface Period {
  readonly from: number;
  readonly until: number;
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
  readonly wish: 'seen' | 'hidden during' | 'hidden from then on';
  readonly after: string | null;
  readonly effects: readonly Effect[];
}

const SNOUT = { x: -74, y: -78 } as const;
const HEAD = { x: 0, y: -160 } as const;

export const CLIPS: Readonly<Record<string, ClipLook>> = {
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
    wish: 'seen',
    after: null,
    effects: [
      { kind: 'landing', at: 1.784, on: { x: -46, y: -92 } },
      {
        kind: 'burst',
        at: 1.284,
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
    lift: { from: 1.383, until: 2.873, height: 26 },
    glow: null,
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
    glow: { from: 0.58, until: 2.66 },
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
    wish: 'hidden during',
    after: 'knight-clean',
    effects: [],
  },
};
