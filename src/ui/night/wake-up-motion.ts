import { ease } from '../../model/ease';
import { secondsOf, startOf } from '../professor/frames';
import { ASLEEP, STANDING } from '../professor/pose';
import type { Cue } from '../../model/cue';
import type { NightScene } from './goodbye-motion';

const LEAVES_THE_BED = 18;
const BACK_ON_HIS_FEET = 26;
const CAP_OFF = 36;

export const WAKES_AT = 0.25;

const atFrame = (frame: number): number => WAKES_AT + startOf('wake-up', frame);

const DAY_AT = 0.6;
const LANDED_AT = atFrame(BACK_ON_HIS_FEET);
const LAMPS_ON_AT = [LANDED_AT + 0.05, LANDED_AT + 0.35] as const;

export const WAKE_UP_SECONDS = WAKES_AT + secondsOf('wake-up');

export const wakeUpAt = (t: number): NightScene => ({
  pose: t < LANDED_AT ? ASLEEP : STANDING,
  breath: 1 - ease(t, 0, WAKES_AT),
  isNight: t < DAY_AT,
  lamps: [t >= LAMPS_ON_AT[0], t >= LAMPS_ON_AT[1]],
});

export const WAKE_UP_CUES: readonly Cue[] = [
  { at: atFrame(LEAVES_THE_BED), sound: 'boing', gain: 0.6 },
  ...LAMPS_ON_AT.map((at): Cue => ({ at, sound: 'click', gain: 0.6 })),
  { at: atFrame(CAP_OFF), sound: 'pop' },
];
