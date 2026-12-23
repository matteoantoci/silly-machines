import type { Ending } from '../ending';

const SQUIRT = 0.29;
const RUN = [0.98, 1.11, 1.24, 1.37] as const;
const FLY = 1.565;
const LANDED = 2.62;

export const knightPropeller: Ending = {
  clip: 'knight-oil',
  delay: 0.9,
  seconds: 4.1,
  frames: [
    0, 0.12, 0.22, 0.29, 0.36, 0.43, 0.5, 0.57, 0.64, 0.71, 0.78, 0.85, 0.915, 0.98, 1.045, 1.11, 1.175, 1.24, 1.305,
    1.37, 1.435, 1.5, 1.565, 1.615, 1.665, 1.715, 1.765, 1.845, 1.925, 2.005, 2.085, 2.165, 2.245, 2.325, 2.405, 2.485,
    2.565, 2.615, 2.665, 2.715, 2.765, 2.825, 2.885, 2.945, 3.025,
  ],
  cues: [
    { at: SQUIRT, sound: 'squeak', rate: 0.6 },
    ...RUN.map((at, i) => ({ at, sound: 'clack' as const, rate: 0.8 + i * 0.1 })),
    { at: FLY, sound: 'fan', seconds: LANDED - FLY },
    { at: FLY, sound: 'cheer' },
    { at: LANDED, sound: 'clack', rate: 0.6 },
  ],
  ride: null,
  rest: { x: -74.3, y: 0 },
};
