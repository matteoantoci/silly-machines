import type { Ending } from '../ending';

const BITE = 0.42;
const STRETCH = 0.81;
const SNAP = 1.4;
const LICK = 2.52;
const GULP = 2.76;

export const dragonGum: Ending = {
  clip: 'dragon-marshmallow',
  delay: 0.9,
  seconds: 3.9,
  frames: [
    0, 0.12, 0.22, 0.27, 0.32, 0.37, 0.42, 0.51, 0.6, 0.69, 0.75, 0.81, 0.87, 0.93, 0.99, 1.05, 1.15, 1.4, 1.46, 1.52,
    1.82, 2.52, 2.58, 2.64, 2.7, 2.76, 2.82, 2.92, 3.02,
  ],
  cues: [
    { at: BITE, sound: 'thud' },
    { at: STRETCH, sound: 'squeak', rate: 0.5 },
    { at: SNAP, sound: 'boing' },
    { at: SNAP + 0.1, sound: 'cheer' },
    { at: LICK, sound: 'squeak', rate: 0.8 },
    { at: GULP, sound: 'pop', rate: 0.6 },
  ],
  ride: null,
  rest: { x: -84.9, y: 0 },
};
