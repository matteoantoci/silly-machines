import type { Ending, Period } from '../ending';

const JUMP = 0.26;
const INTO_THE_TROUSERS = 0.86;
const INFLATE = 1.05;
const FLOAT = 1.49;
const AIR_OUT = 2.68;
const LANDED = 3.02;
export const BALLOON_FLIGHT: Period = { from: 1.383, until: 2.873 };

export const kingBalloon: Ending = {
  clip: 'king-trousers',
  delay: 0.9,
  seconds: 4.2,
  frames: [
    0, 0.12, 0.19, 0.26, 0.31, 0.36, 0.41, 0.475, 0.54, 0.605, 0.67, 0.735, 0.777, 0.819, 0.861, 0.903, 0.978, 1.053,
    1.183, 1.233, 1.283, 1.333, 1.383, 1.433, 1.483, 1.653, 1.823, 1.993, 2.163, 2.333, 2.503, 2.673, 2.723, 2.773,
    2.823, 2.873, 2.943, 3.013, 3.083, 3.173,
  ],
  cues: [
    { at: JUMP, sound: 'boing' },
    { at: INTO_THE_TROUSERS, sound: 'pop' },
    { at: INFLATE, sound: 'squeak', rate: 0.5 },
    { at: FLOAT, sound: 'cheer' },
    { at: AIR_OUT, sound: 'squeak', rate: 1.6 },
    { at: LANDED, sound: 'thud' },
  ],
  ride: null,
  rest: { x: -81.9, y: 0 },
};
