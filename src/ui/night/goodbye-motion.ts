import { ease } from '../../model/ease';
import { secondsOf, startOf } from '../professor/frames';
import { ASLEEP, SLEEPY, STANDING, type ProfessorPose } from '../professor/pose';
import type { Cue } from '../../model/cue';
import type { Lamps } from '../look/workshop';

const YAWNS_AT = 0.35;
const CAP_OUT_OF_THE_POCKET = 31;
const CAP_ON = 47;
const HEAD_ON_THE_PILLOW = 32;

export const TO_BED_AT = secondsOf('yawn');
export const ASLEEP_AT = TO_BED_AT + secondsOf('to-bed');

const NIGHT_AT = 1.8;
const CAP_ON_AT = startOf('yawn', CAP_ON);
const IN_BED_AT = TO_BED_AT + startOf('to-bed', HEAD_ON_THE_PILLOW);
const LAMPS_OFF_AT = [ASLEEP_AT + 0.2, ASLEEP_AT + 0.8] as const;
const DEEP_BREATH_AT = ASLEEP_AT + 1.5;

export const GOODBYE_SECONDS = ASLEEP_AT + 1.7;

export interface NightScene {
  readonly pose: ProfessorPose;
  readonly breath: number;
  readonly isNight: boolean;
  readonly lamps: Lamps;
}

const poseAt = (t: number): ProfessorPose => {
  if (t >= IN_BED_AT) {
    return ASLEEP;
  }
  return t >= CAP_ON_AT ? SLEEPY : STANDING;
};

export const goodbyeAt = (t: number): NightScene => ({
  pose: poseAt(t),
  breath: ease(t, ASLEEP_AT, DEEP_BREATH_AT),
  isNight: t >= NIGHT_AT,
  lamps: [t < LAMPS_OFF_AT[0], t < LAMPS_OFF_AT[1]],
});

export const GOODBYE_CUES: readonly Cue[] = [
  { at: YAWNS_AT, sound: 'yawn' },
  { at: startOf('yawn', CAP_OUT_OF_THE_POCKET), sound: 'pop' },
  { at: IN_BED_AT, sound: 'boing', gain: 0.6, rate: 0.8 },
  ...LAMPS_OFF_AT.map((at): Cue => ({ at, sound: 'click', gain: 0.6 })),
];
