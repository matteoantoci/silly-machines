import type { Sound } from '../cue';

export interface Material {
  readonly friction: number;
  readonly bounce: number;
  readonly density: number;
  readonly grip: 'average' | 'min' | 'max';
  readonly isSpringy: boolean;
  readonly drag: number;
  readonly spinDrag: number;
  readonly sail: { readonly push: number; readonly lift: number } | null;
  readonly sound: Sound;
  readonly isSoft: boolean;
  readonly isWet: boolean;
}

const plain = {
  grip: 'average',
  isSpringy: false,
  drag: 0,
  spinDrag: 0,
  sail: null,
  sound: 'thud',
  isSoft: false,
  isWet: false,
} as const;
const sail = { push: 1, lift: 0 } as const;

export const MATERIALS = {
  ball: { ...plain, friction: 0.12, bounce: 0.2, density: 2.5, grip: 'min', drag: 0.12, spinDrag: 0.8, sail },
  steel: { ...plain, friction: 0.12, bounce: 0.2, density: 5, grip: 'min', drag: 0.12, spinDrag: 0.8 },
  domino: { ...plain, friction: 0.3, bounce: 0, density: 0.6, sound: 'clack' },
  cushion: {
    ...plain,
    friction: 0.2,
    bounce: 0.82,
    density: 3,
    isSpringy: true,
    sound: 'boing',
    isSoft: true,
  },
  wood: { ...plain, friction: 0.5, bounce: 0.1, density: 1 },
  cheese: { ...plain, friction: 0.5, bounce: 0, density: 4 },
  fan: { ...plain, friction: 0.9, bounce: 0.1, density: 5 },
  magnet: { ...plain, friction: 0.5, bounce: 0, density: 5 },
  boot: { ...plain, friction: 0.5, bounce: 0, density: 4 },
  cart: {
    ...plain,
    friction: 0.02,
    bounce: 0,
    density: 1.6,
    grip: 'min',
    spinDrag: 2,
    sail: { push: 0.55, lift: 26 },
  },
  tower: { ...plain, friction: 0.12, bounce: 0, density: 0.5 },
  wish: { ...plain, friction: 0.22, bounce: 0.05, density: 0.35, grip: 'min', spinDrag: 9, sail },
  target: { ...plain, friction: 1.4, bounce: 0, density: 1, grip: 'max' },
  tub: { ...plain, friction: 0.5, bounce: 0, density: 1, isWet: true },
  button: { ...plain, friction: 0.5, bounce: 0.2, density: 1 },
} as const satisfies Readonly<Record<string, Material>>;
