import type { Ending } from '../ending';

const TICKLE = 0.5;
const FLAME = 1.39;
const CANDLES = 1.795;
const POP_UP = 2.755;
const SHARED_HAT = 3.235;

export const dragonCake: Ending = {
  clip: 'dragon-cake',
  delay: 0.9,
  seconds: 5.2,
  frames: [
    0, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.67, 0.74, 1.29, 1.34, 1.39, 1.435, 1.48, 1.525, 1.57, 1.615, 1.66, 1.705,
    1.75, 1.795, 1.855, 1.915, 1.975, 2.475, 2.525, 2.575, 2.665, 2.755, 2.805, 2.855, 2.905, 2.995, 3.085, 3.135,
    3.185, 3.235, 3.285, 3.355, 3.425, 3.495, 3.565, 3.635,
  ],
  cues: [
    { at: TICKLE, sound: 'squeak', rate: 0.7 },
    { at: FLAME - 0.1, sound: 'sneeze' },
    { at: CANDLES, sound: 'pop', rate: 1.3 },
    { at: CANDLES + 0.12, sound: 'pop', rate: 1.45 },
    { at: CANDLES + 0.24, sound: 'pop', rate: 1.6 },
    { at: POP_UP, sound: 'boing' },
    { at: POP_UP + 0.1, sound: 'cheer' },
    { at: SHARED_HAT, sound: 'thud' },
    { at: SHARED_HAT + 0.1, sound: 'squeak', rate: 1.2 },
  ],
  ride: null,
  rest: { x: -100.1, y: 0 },
};
