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
import { castle13 } from './castle-13';
import { castle14 } from './castle-14';
import { castle15 } from './castle-15';
import { castle16 } from './castle-16';
import { castle17 } from './castle-17';
import { castle18 } from './castle-18';
import { castle19 } from './castle-19';
import { castle20 } from './castle-20';
import { castle21 } from './castle-21';
import { castle22 } from './castle-22';
import { castle23 } from './castle-23';
import { castle24 } from './castle-24';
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
    castle13,
    castle14,
    castle15,
    castle16,
    castle17,
    castle18,
    castle19,
    castle20,
    castle21,
    castle22,
    castle23,
    castle24,
  ],
} satisfies Partial<Record<Place, readonly Level[]>>;

export type MadePlace = keyof typeof LEVELS_OF;

export const LEVELS: readonly Level[] = Object.values(LEVELS_OF).flat();
