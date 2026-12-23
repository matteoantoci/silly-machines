import type { Ending, Period } from '../ending';

const HOP = 0.26;
const UNDER_THE_SHEET = 0.64;
const DANCE = [1.26, 1.5, 1.74, 1.98, 2.22, 2.46] as const;
const LAMP_BACK = 2.9;
export const LANTERN_GLOW: Period = { from: 0.58, until: 2.66 };

export const ghostLantern: Ending = {
  clip: 'ghost-lamp',
  delay: 0.9,
  seconds: 4.3,
  frames: [
    0, 0.12, 0.19, 0.26, 0.33, 0.4, 0.46, 0.52, 0.58, 0.64, 0.7, 0.76, 0.82, 0.98, 1.18, 1.26, 1.34, 1.42, 1.5, 1.58,
    1.66, 1.74, 1.82, 1.9, 1.98, 2.06, 2.14, 2.22, 2.3, 2.38, 2.46, 2.54, 2.6, 2.66, 2.72, 2.78, 2.84, 2.9, 2.97, 3.04,
    3.11, 3.21,
  ],
  cues: [
    { at: HOP, sound: 'boing', rate: 1.2 },
    { at: UNDER_THE_SHEET, sound: 'pop' },
    { at: UNDER_THE_SHEET + 0.2, sound: 'cheer' },
    ...DANCE.map((at, i) => ({ at, sound: 'squeak' as const, rate: i % 2 === 0 ? 1.2 : 1.5, gain: 0.7 })),
    { at: LAMP_BACK, sound: 'thud' },
  ],
  ride: null,
  rest: { x: -74.3, y: 0 },
};
