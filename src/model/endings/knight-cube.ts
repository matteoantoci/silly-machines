import type { Ending } from '../ending';

const HOP = 0.2;
const BITE = 0.5;
const SQUARE = 1.18;
const STEPS = [1.81, 2.05, 2.35] as const;
const ROUND = 2.61;

export const knightCube: Ending = {
  clip: 'knight-sandwich',
  delay: 0.9,
  seconds: 3.9,
  frames: [
    0, 0.12, 0.2, 0.26, 0.32, 0.38, 0.44, 0.5, 0.57, 0.68, 0.79, 0.9, 1.01, 1.12, 1.18, 1.25, 1.67, 1.74, 1.81, 1.88,
    1.95, 2.05, 2.15, 2.25, 2.35, 2.45, 2.55, 2.61, 2.67, 2.73, 2.79, 2.85, 2.91, 2.99,
  ],
  cues: [
    { at: HOP, sound: 'boing', rate: 1.3 },
    { at: BITE, sound: 'pop', rate: 0.6 },
    { at: SQUARE, sound: 'clack', rate: 0.5 },
    { at: SQUARE + 0.1, sound: 'cheer' },
    ...STEPS.map((at) => ({ at, sound: 'clack' as const, rate: 0.8 })),
    { at: ROUND, sound: 'pop' },
  ],
  ride: null,
  rest: { x: -77.35, y: 0 },
};
