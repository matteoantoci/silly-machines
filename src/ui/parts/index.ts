import { boot } from './boot';
import { cheese } from './cheese';
import { cushion } from './cushion';
import { fan } from './fan';
import { magnet } from './magnet';
import type { Part } from '../../model/parts';
import type { PartDrawing } from './drawing';

export const PART_DRAWINGS: Readonly<Record<Part, PartDrawing>> = { cushion, cheese, fan, boot, magnet };
