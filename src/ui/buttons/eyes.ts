import type { Point } from '../../model/level';

export interface EyesPose {
  readonly gaze: Point;
  readonly lids: number;
}

export const EYES_AHEAD: EyesPose = { gaze: { x: 0, y: 0 }, lids: 0 };
