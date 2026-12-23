import type { Ending } from '../ending';

const HOP = 0.26;
const BOUNCES = [0.63, 1.15, 1.67] as const;
const HUG = 2.62;

export const ghostTrampoline: Ending = {
  clip: 'ghost-teddy',
  delay: 0.9,
  seconds: 3.9,
  frames: [
    0, 0.12, 0.19, 0.26, 0.32, 0.38, 0.44, 0.5, 0.57, 0.63, 0.69, 0.75, 0.81, 0.87, 0.97, 1.03, 1.09, 1.15, 1.21, 1.27,
    1.33, 1.39, 1.45, 1.55, 1.61, 1.67, 1.73, 2.14, 2.2, 2.26, 2.32, 2.41, 2.5, 2.56, 2.62, 2.69, 2.76, 2.83, 2.93,
  ],
  cues: [
    { at: HOP, sound: 'boing', rate: 1.4 },
    ...BOUNCES.map((at, i) => ({ at, sound: 'boing' as const, rate: 1.1 - i * 0.2 })),
    { at: BOUNCES[0], sound: 'cheer' },
    { at: HUG, sound: 'squeak', rate: 0.8 },
  ],
  ride: null,
  rest: { x: -69.75, y: 0 },
};
