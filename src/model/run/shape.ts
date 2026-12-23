import type { Disc, Point } from '../level';

export type Shape =
  | {
      readonly form: 'block';
      readonly x: number;
      readonly y: number;
      readonly width: number;
      readonly height: number;
      readonly round: number;
    }
  | ({ readonly form: 'disc' } & Disc)
  | { readonly form: 'outline'; readonly points: readonly Point[] };
