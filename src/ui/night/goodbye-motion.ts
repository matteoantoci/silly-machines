import { along, ease } from '../../model/ease';
import { FOUND_AT, pullAt } from '../professor/arm';
import { capOnAt, ON_THE_HEAD_AT, whereIs } from '../professor/cap';
import { ASLEEP, STANDING, type ProfessorPose } from '../professor/pose';
import { bounce, hop, shareOf } from './hop';
import type { Cue } from '../../model/cue';

export const GOODBYE_SECONDS = 9.4;

const NIGHT_AT = 1.8;
const PULL_AT = 2.2;
const CAP_ON_AT = PULL_AT + ON_THE_HEAD_AT;
const WALK_AT = 4.8;
const JUMP_AT = 5.9;
const UNDER_THE_BLANKET_AT = 6.32;
const LANDED_AT = 6.6;
const LAMPS_OFF_AT = [7.1, 7.6] as const;
const ASLEEP_AT = 8.6;

const STEPS = 4;
const WADDLE = 6;
const STEP_HEIGHT = 5;
const BESIDE_THE_BED = { x: -62, y: 0 } as const;
const INTO_THE_BED = { from: BESIDE_THE_BED, to: ASLEEP.at, height: 62 } as const;

export interface NightScene {
  readonly pose: ProfessorPose;
  readonly isNight: boolean;
  readonly lamps: readonly [boolean, boolean];
}

const walkAt = (t: number): Pick<ProfessorPose, 'at' | 'turn'> => {
  const share = shareOf(t, WALK_AT, JUMP_AT);
  const step = Math.sin(share * STEPS * Math.PI);
  return {
    at: { x: BESIDE_THE_BED.x * share, y: -STEP_HEIGHT * Math.abs(step) },
    turn: WADDLE * step,
  };
};

const placeAt = (t: number): Pick<ProfessorPose, 'at' | 'turn'> =>
  t < JUMP_AT
    ? walkAt(t)
    : { at: hop(INTO_THE_BED, shareOf(t, JUMP_AT, LANDED_AT)), turn: ASLEEP.turn * ease(t, JUMP_AT, LANDED_AT) };

const lidsAt = (t: number): number =>
  along(t, [
    [0, 0.42],
    [0.6, 0.55],
    [0.9, 1],
    [1.7, 1],
    [2.2, 0.4],
    [CAP_ON_AT - 0.7, 0.25],
    [WALK_AT, 0.5],
    [LANDED_AT, 0.35],
    [ASLEEP_AT - 1, 0.6],
    [ASLEEP_AT, ASLEEP.lids],
  ]);

const yawnAt = (t: number): number =>
  along(t, [
    [0.5, 0],
    [1, 1],
    [1.6, 1],
    [2.1, 0],
    [ASLEEP_AT, 0],
    [GOODBYE_SECONDS - 0.2, ASLEEP.yawn],
  ]);

const squashAt = (t: number): number =>
  -0.05 * (ease(t, 0.5, 1) - ease(t, 1.6, 2.1)) + bounce(t - CAP_ON_AT, 0.06) + bounce(t - LANDED_AT, 0.16);

const isBefore = (t: number, end: number): boolean => t < end;

const poseAt = (t: number): ProfessorPose => {
  const cap = capOnAt(t - PULL_AT);
  return {
    ...STANDING,
    ...placeAt(t),
    focus: isBefore(t, CAP_ON_AT) ? whereIs(cap) : null,
    squash: squashAt(t),
    nod: along(t, [
      [0.5, 0],
      [1, -7],
      [1.6, -7],
      [2.1, 0],
    ]),
    lids: lidsAt(t),
    yawn: yawnAt(t),
    arm: isBefore(t, PULL_AT) ? STANDING.arm : pullAt(t - PULL_AT),
    cap,
    tuck: ease(t, UNDER_THE_BLANKET_AT, LANDED_AT),
  };
};

export const goodbyeAt = (t: number): NightScene => ({
  pose: poseAt(t),
  isNight: t >= NIGHT_AT,
  lamps: [isBefore(t, LAMPS_OFF_AT[0]), isBefore(t, LAMPS_OFF_AT[1])],
});

export const GOODBYE_CUES: readonly Cue[] = [
  { at: PULL_AT + FOUND_AT, sound: 'pop' },
  { at: LANDED_AT, sound: 'boing', gain: 0.6, rate: 0.8 },
  ...LAMPS_OFF_AT.map((at): Cue => ({ at, sound: 'click', gain: 0.6 })),
];
