import { castle1 } from './castle-1';
import { castle2 } from './castle-2';
import { castle3 } from './castle-3';
import { castle4 } from './castle-4';
import { castle5 } from './castle-5';
import { castle6 } from './castle-6';
import { castle7 } from './castle-7';
import { castle8 } from './castle-8';
import { castle9 } from './castle-9';
import { castle10 } from './castle-10';
import { castle11 } from './castle-11';
import { castle12 } from './castle-12';
import type { Level, Place } from '../level';

const LEVELS_OF = {
  castle: [
    castle1,
    castle2,
    castle3,
    castle4,
    castle5,
    castle6,
    castle7,
    castle8,
    castle9,
    castle10,
    castle11,
    castle12,
  ],
} satisfies Partial<Record<Place, readonly Level[]>>;

export type MadePlace = keyof typeof LEVELS_OF;

export const LEVELS: readonly Level[] = Object.values(LEVELS_OF).flat();
