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

export interface ClipLook {
  readonly columns: number;
  readonly count: number;
  readonly cell: { readonly width: number; readonly height: number };
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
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
};
