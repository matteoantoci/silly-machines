import type { Ending, Period } from '../ending';

const JUMP = 0.26;
const SPLASH = 0.46;
const EYES = 1.08;
const HOP_OUT = 2.18;
const LANDED = 2.42;
export const OUT_OF_THE_STILL_PICTURE: Period = { from: 0.31, until: LANDED };

export const kingBath: Ending = {
  clip: 'king-bath',
  delay: 0.9,
  seconds: 3.8,
  frames: [
    0, 0.12, 0.19, 0.26, 0.31, 0.36, 0.41, 0.46, 0.52, 0.58, 0.64, 0.71, 0.78, 0.85, 0.92, 1.0, 1.08, 1.15, 1.22, 1.52,
    1.82, 2.12, 2.18, 2.24, 2.3, 2.36, 2.42, 2.49, 2.56, 2.64, 2.72,
  ],
  cues: [
    { at: JUMP, sound: 'boing' },
    { at: SPLASH, sound: 'pop', rate: 0.5 },
    { at: SPLASH + 0.12, sound: 'pop', rate: 0.8 },
    { at: EYES, sound: 'squeak', rate: 1.4 },
    { at: EYES + 0.15, sound: 'cheer' },
    { at: HOP_OUT, sound: 'boing', rate: 1.2 },
    { at: LANDED, sound: 'thud' },
  ],
  ride: null,
  rest: { x: -101.4, y: 0 },
};
