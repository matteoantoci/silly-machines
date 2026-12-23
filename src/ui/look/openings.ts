import type { Point } from '../../model/level';

export interface Pose {
  readonly at: number;
  readonly angle?: number;
  readonly stretch?: number;
  readonly right?: number;
  readonly up?: number;
}

export interface Tickle {
  readonly from: number;
  readonly until: number;
  readonly spots: readonly (Point & { readonly angle: number })[];
}

export interface OpeningLook {
  readonly poses: readonly Pose[];
  readonly tickle: Tickle | null;
}

export const openingId = ({ character, wish }: { readonly character: string; readonly wish: string }): string =>
  `${character} ${wish}`;

export const OPENINGS: Readonly<Record<string, OpeningLook>> = {
  'dragon tissues': {
    poses: [
      { at: 0 },
      { at: 0.25, angle: 0.05, stretch: 1.02 },
      { at: 0.37, angle: 0.025, stretch: 1.02 },
      { at: 0.49, angle: 0.06, stretch: 1.03 },
      { at: 0.61, angle: 0.035, stretch: 1.03 },
      { at: 0.95, angle: 0.09, stretch: 1.06 },
      { at: 1.2, angle: -0.03, stretch: 0.96 },
      { at: 1.5 },
    ],
    tickle: {
      from: 0.1,
      until: 1.05,
      spots: [
        { x: 0.0, y: 0.23, angle: -2.6 },
        { x: 0.07, y: 0.2, angle: -2 },
        { x: 0.15, y: 0.2, angle: -1.4 },
      ],
    },
  },
};
