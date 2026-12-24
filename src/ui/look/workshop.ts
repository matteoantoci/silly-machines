import { DOOR_SIZE } from './doors';
import type { Point } from '../../model/level';

export interface LayerLook {
  readonly picture: string;
  readonly left: number;
  readonly top: number;
  readonly width: number;
  readonly height: number;
}

export const WINDOW_VIEW: LayerLook = { picture: 'workshop-view', left: 20, top: 50, width: 130, height: 131.67 };

export const ROOM: LayerLook = { picture: 'workshop', left: 0, top: 0, width: 844, height: 390 };

export const LAMP_LIGHTS: readonly LayerLook[] = [
  { picture: 'workshop-light-left', left: 175, top: 62.33, width: 100, height: 76.67 },
  { picture: 'workshop-light-right', left: 561, top: 62.33, width: 100, height: 76.67 },
];

export type Lamps = readonly [boolean, boolean];

export const BOTH_LAMPS_ON: Lamps = [true, true];

export const BED: LayerLook = { picture: 'bed', left: 20, top: 213, width: 151, height: 105 };

export const BLANKET: LayerLook = { picture: 'blanket', left: 57.6, top: 248.9, width: 113.4, height: 54.3 };

export const PROFESSOR_FOOT: Point = { x: 212, y: 345 };

const DOORS = { left: 274, right: 778, middle: 422, base: 345, gap: 16, widest: 133 } as const;

export interface DoorPlace extends Point {
  readonly width: number;
  readonly height: number;
}

export const doorAt = (index: number, count: number): DoorPlace => {
  const gaps = (count - 1) * DOORS.gap;
  const width = Math.min(DOORS.widest, (DOORS.right - DOORS.left - gaps) / count);
  const height = (width * DOOR_SIZE.height) / DOOR_SIZE.width;
  const left = Math.max(DOORS.left, DOORS.middle - (count * width + gaps) / 2);
  return { x: left + index * (width + DOORS.gap) + width / 2, y: DOORS.base - height / 2, width, height };
};
