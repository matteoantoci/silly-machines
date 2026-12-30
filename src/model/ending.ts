import type { Cue } from './cue';
import type { Point } from './level';

export type ClipName =
  | 'king-trousers'
  | 'king-bath'
  | 'ghost-lamp'
  | 'ghost-teddy'
  | 'dragon-sneeze'
  | 'dragon-marshmallow'
  | 'dragon-cake'
  | 'knight-oil'
  | 'knight-sandwich';

export interface Period {
  readonly from: number;
  readonly until: number;
}

export interface Ride {
  readonly path: readonly Point[];
  readonly lean: { readonly angle: number; readonly at: number };
  readonly toss: { readonly frame: number; readonly speed: number; readonly landing: number };
  readonly catchSeconds: number;
}

export interface Ending {
  readonly clip: ClipName;
  readonly delay: number;
  readonly seconds: number;
  readonly frames: readonly number[];
  readonly cues: readonly Cue[];
  readonly ride: Ride | null;
  readonly rest: Point | null;
}

export const frameAt = ({ frames }: Ending, seconds: number): number => {
  const next = frames.findIndex((start) => start > seconds);
  return next === -1 ? frames.length - 1 : Math.max(0, next - 1);
};
