import { STANDS } from '../level/draw/job';
import type { Part } from '../../model/parts';

export const SPOT = { x: 580, y: 330 } as const;
export const PART_SCALE = 2.6;

export const middleOf = (part: Part): number => SPOT.x + STANDS[part].x * PART_SCALE;
