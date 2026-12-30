import { PART_DRAWINGS } from '../parts';
import type { Part } from '../../model/parts';

export const SPOT = { x: 580, y: 330 } as const;
export const PART_SCALE = 2.6;

export const middleOf = (part: Part): number => SPOT.x + PART_DRAWINGS[part].stand.x * PART_SCALE;
