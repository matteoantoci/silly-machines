import { along, ease } from '../../model/ease';
import { doorAt, PROFESSOR_FOOT } from '../look/workshop';
import { capOffAt } from '../professor/cap';
import { ASLEEP, STANDING, type ProfessorPose } from '../professor/pose';
import { bounce, hop, shareOf } from './hop';
import type { Cue } from '../../model/cue';
import type { NightScene } from './goodbye-motion';

export const WAKE_UP_SECONDS = 5.2;

const DAY_AT = 0.6;
const JUMP_AT = 2.3;
const OUT_OF_BED_AT = 2.65;
const LANDED_AT = 3.05;
const LAMPS_ON_AT = [3.2, 3.5] as const;
const CAP_OFF_AT = 3.7;
const OUT_OF_THE_BED = { from: ASLEEP.at, to: STANDING.at, height: 66 } as const;
const DOOR = doorAt(0, 1);
const THE_FIRST_DOOR = { x: DOOR.x - PROFESSOR_FOOT.x, y: DOOR.y - PROFESSOR_FOOT.y } as const;

const lidsAt = (t: number): number =>
  along(t, [
    [0.3, ASLEEP.lids],
    [0.7, 0.45],
    [0.95, 0.9],
    [1.2, 0.4],
    [1.5, 1],
    [1.9, 1],
    [JUMP_AT, 0.2],
    [LANDED_AT, 0],
  ]);

const yawnAt = (t: number): number =>
  along(t, [
    [0, ASLEEP.yawn],
    [0.4, 0],
    [1.2, 0],
    [1.55, 0.9],
    [1.85, 0.9],
    [JUMP_AT - 0.1, 0],
  ]);

const poseAt = (t: number): ProfessorPose => ({
  ...STANDING,
  focus: t >= LANDED_AT && t < CAP_OFF_AT ? THE_FIRST_DOOR : null,
  at: hop(OUT_OF_THE_BED, shareOf(t, JUMP_AT, LANDED_AT)),
  turn: ASLEEP.turn * (1 - ease(t, JUMP_AT, LANDED_AT)),
  squash: t < JUMP_AT ? bounce(t - 0.05, 0.05) * ease(t, 0, 0.1) : bounce(t - LANDED_AT, 0.12),
  lids: lidsAt(t),
  yawn: yawnAt(t),
  cap: capOffAt(t - CAP_OFF_AT),
  tuck: 1 - ease(t, JUMP_AT, OUT_OF_BED_AT),
});

export const wakeUpAt = (t: number): NightScene => ({
  pose: poseAt(t),
  isNight: t < DAY_AT,
  lamps: [t >= LAMPS_ON_AT[0], t >= LAMPS_ON_AT[1]],
});

export const WAKE_UP_CUES: readonly Cue[] = [
  { at: JUMP_AT, sound: 'boing', gain: 0.6 },
  ...LAMPS_ON_AT.map((at): Cue => ({ at, sound: 'click', gain: 0.6 })),
  { at: CAP_OFF_AT, sound: 'pop' },
];
